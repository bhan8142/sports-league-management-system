import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import UserLayout from '../../layouts/UserLayout';
import { useMatch } from '../../context/MatchContext';
import { useLeague } from '../../context/LeagueContext';
import {
  FaCalendarAlt, FaMapMarkerAlt, FaTicketAlt, FaFilter,
  FaClock, FaFutbol, FaTrophy,
} from 'react-icons/fa';

/* ---- Helpers ---- */
function formatMatchDate(dateStr) {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

function getCountdown(dateStr, timeStr) {
  try {
    const target = new Date(`${dateStr}T${timeStr || '00:00'}`);
    const diff = target - Date.now();
    if (diff <= 0) return 'Starting soon';
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  } catch {
    return dateStr;
  }
}

/* ---- Pulsing Live Badge ---- */
function LiveBadge() {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      background: 'rgba(239,68,68,0.15)', color: '#ef4444',
      border: '1px solid rgba(239,68,68,0.4)',
      padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
    }}>
      <span style={{ animation: 'pulse 1.5s infinite', display: 'inline-block', fontSize: 8 }}>●</span>
      LIVE
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.3}}`}</style>
    </span>
  );
}

/* ---- Match Card ---- */
function MatchCard({ match, homeTeam, awayTeam, league, onBook }) {
  const isLive = match.status === 'Live';
  const isUpcoming = match.status === 'Upcoming';
  const isCompleted = match.status === 'Completed';

  return (
    <div
      className="match-card"
      style={{
        borderColor: isLive ? 'rgba(239,68,68,0.3)' : undefined,
        boxShadow: isLive ? '0 0 20px rgba(239,68,68,0.08)' : undefined,
      }}
    >
      {/* Card Header */}
      <div className="match-card-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span className="match-card-league">{league?.name || 'Unknown League'}</span>
        </div>
        {isLive && <LiveBadge />}
        {isUpcoming && (
          <span style={{
            background: 'rgba(14,165,233,0.15)', color: 'var(--accent-blue)',
            border: '1px solid rgba(14,165,233,0.4)', padding: '3px 10px',
            borderRadius: 20, fontSize: 11, fontWeight: 700,
          }}>
            UPCOMING
          </span>
        )}
        {isCompleted && (
          <span style={{
            background: 'rgba(100,116,139,0.15)', color: '#94a3b8',
            border: '1px solid rgba(100,116,139,0.3)', padding: '3px 10px',
            borderRadius: 20, fontSize: 11, fontWeight: 600,
          }}>
            FINAL
          </span>
        )}
      </div>

      {/* Teams */}
      <div className="match-teams">
        {/* Home Team */}
        <div className="match-team">
          <img
            src={homeTeam?.logo || `https://api.dicebear.com/7.x/identicon/svg?seed=${match.homeTeamId}`}
            alt={homeTeam?.name || 'Home'}
            style={{ width: 52, height: 52, borderRadius: 12, border: '2px solid var(--card-border)', objectFit: 'cover' }}
            onError={e => { e.target.src = `https://api.dicebear.com/7.x/identicon/svg?seed=${match.homeTeamId}`; }}
          />
          <span className="match-team-name">{homeTeam?.name || 'Home Team'}</span>
        </div>

        {/* Score / VS */}
        <div className="match-score-box">
          {isLive && (
            <>
              <div className="match-score" style={{ color: '#ef4444' }}>
                {match.homeScore ?? 0} <span style={{ color: 'var(--text-muted)', fontSize: 20 }}>-</span> {match.awayScore ?? 0}
              </div>
              <div style={{ fontSize: 11, color: '#ef4444', marginTop: 2, fontWeight: 600 }}>
                ● {match.timer || 0}'
              </div>
            </>
          )}
          {isCompleted && (
            <div className="match-score" style={{ color: 'var(--text-primary)' }}>
              {match.homeScore ?? 0} <span style={{ color: 'var(--text-muted)', fontSize: 20 }}>-</span> {match.awayScore ?? 0}
            </div>
          )}
          {isUpcoming && (
            <>
              <div className="match-vs">vs</div>
              <div style={{ fontSize: 11, color: 'var(--accent-blue)', marginTop: 4, fontWeight: 600 }}>
                ⏱ {getCountdown(match.date, match.time)}
              </div>
            </>
          )}
        </div>

        {/* Away Team */}
        <div className="match-team">
          <img
            src={awayTeam?.logo || `https://api.dicebear.com/7.x/identicon/svg?seed=${match.awayTeamId}`}
            alt={awayTeam?.name || 'Away'}
            style={{ width: 52, height: 52, borderRadius: 12, border: '2px solid var(--card-border)', objectFit: 'cover' }}
            onError={e => { e.target.src = `https://api.dicebear.com/7.x/identicon/svg?seed=${match.awayTeamId}`; }}
          />
          <span className="match-team-name">{awayTeam?.name || 'Away Team'}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="match-card-footer">
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          <div className="match-meta">
            <FaCalendarAlt size={11} />
            <span>{formatMatchDate(match.date)}</span>
          </div>
          {match.time && (
            <div className="match-meta">
              <FaClock size={11} />
              <span>{match.time}</span>
            </div>
          )}
          {match.venue && (
            <div className="match-meta">
              <FaMapMarkerAlt size={11} />
              <span>{match.venue}</span>
            </div>
          )}
        </div>

        {isUpcoming && (
          <button
            onClick={() => onBook(match.id)}
            className="btn-sport btn-sport-orange btn-sport-sm"
            style={{ flexShrink: 0 }}
          >
            <FaTicketAlt /> Book Ticket
          </button>
        )}

        {isLive && match.events && match.events.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {match.events.slice(-3).map((ev, i) => (
              <span key={i} style={{
                fontSize: 11, color: 'var(--text-muted)',
                background: 'rgba(0,0,0,0.3)', borderRadius: 6, padding: '2px 6px',
              }}>
                {ev.type === 'goal' ? '⚽' : ev.type === 'yellow' ? '🟨' : ev.type === 'red' ? '🟥' : '📋'} {ev.player} {ev.minute}'
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---- Main Page ---- */
export default function MatchesPage() {
  const { matches } = useMatch();
  const { teams, leagues } = useLeague();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const preselectedLeague = searchParams.get('league') || 'all';
  const [activeTab, setActiveTab] = useState('Live');
  const [leagueFilter, setLeagueFilter] = useState(preselectedLeague);

  // Switch to Upcoming tab if no live matches on first load
  useEffect(() => {
    const live = matches.filter(m => m.status === 'Live');
    if (live.length === 0) setActiveTab('Upcoming');
  }, [matches]);

  const getTeam = id => teams.find(t => t.id === id);
  const getLeague = id => leagues.find(l => l.id === id);

  const byStatus = useMemo(() => {
    const base = leagueFilter === 'all' ? matches : matches.filter(m => m.leagueId === leagueFilter);
    return {
      Live: base.filter(m => m.status === 'Live'),
      Upcoming: base.filter(m => m.status === 'Upcoming'),
      Completed: base.filter(m => m.status === 'Completed'),
    };
  }, [matches, leagueFilter]);

  const displayed = byStatus[activeTab] || [];

  const TABS = [
    { key: 'Live', label: 'Live', emoji: '🔴', color: '#ef4444' },
    { key: 'Upcoming', label: 'Upcoming', emoji: '📅', color: 'var(--accent-blue)' },
    { key: 'Completed', label: 'Completed', emoji: '✅', color: '#94a3b8' },
  ];

  return (
    <UserLayout>
      {/* Page Header */}
      <div style={{
        background: 'linear-gradient(135deg, var(--secondary) 0%, #0a0e1a 100%)',
        borderBottom: '1px solid var(--card-border)', padding: '48px 24px 40px',
      }}>
        <div style={{ maxWidth: 1400, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: 'linear-gradient(135deg, #10b981, #34d399)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 20,
            }}>
              <FaFutbol />
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#10b981', marginBottom: 2 }}>
                Match Center
              </div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 700, margin: 0 }}>Matches</h1>
            </div>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 15, margin: '8px 0 0', maxWidth: 500 }}>
            Live scores, upcoming fixtures, and completed results — all in one place.
          </p>

          {/* Quick Stats */}
          <div style={{ display: 'flex', gap: 24, marginTop: 24, flexWrap: 'wrap' }}>
            {TABS.map(tab => (
              <div key={tab.key} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 14 }}>{tab.emoji}</span>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: tab.color }}>
                  {byStatus[tab.key].length}
                </span>
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{tab.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs + Filter Bar */}
      <div style={{ background: 'var(--secondary)', borderBottom: '1px solid var(--card-border)', padding: '0 24px' }}>
        <div style={{ maxWidth: 1400, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          {/* Tabs */}
          <div style={{ display: 'flex', gap: 0 }}>
            {TABS.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  padding: '16px 20px', border: 'none', background: 'none',
                  cursor: 'pointer', fontSize: 14, fontWeight: 600,
                  color: activeTab === tab.key ? tab.color : 'var(--text-muted)',
                  borderBottom: activeTab === tab.key ? `2px solid ${tab.color}` : '2px solid transparent',
                  transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 7,
                }}
              >
                <span>{tab.emoji}</span>
                <span>{tab.label}</span>
                <span style={{
                  background: activeTab === tab.key ? tab.color : 'var(--card-bg)',
                  color: activeTab === tab.key ? '#fff' : 'var(--text-muted)',
                  border: `1px solid ${activeTab === tab.key ? tab.color : 'var(--card-border)'}`,
                  padding: '1px 7px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                }}>
                  {byStatus[tab.key].length}
                </span>
              </button>
            ))}
          </div>

          {/* League Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0' }}>
            <FaFilter style={{ color: 'var(--text-muted)', fontSize: 12 }} />
            <select
              value={leagueFilter}
              onChange={e => setLeagueFilter(e.target.value)}
              style={{
                background: 'var(--card-bg)', border: '1px solid var(--card-border)',
                borderRadius: 10, padding: '8px 14px', color: 'var(--text-primary)', fontSize: 13,
                outline: 'none', cursor: 'pointer',
              }}
            >
              <option value="all">All Leagues</option>
              {leagues.map(l => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Match Cards */}
      <div className="user-page">
        {activeTab === 'Live' && displayed.length > 0 && (
          <div style={{
            background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.15)',
            borderRadius: 12, padding: '10px 16px', marginBottom: 24,
            display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#ef4444',
          }}>
            <span style={{ animation: 'pulse 1.5s infinite', display: 'inline-block' }}>●</span>
            <span>
              <strong>{displayed.length} live match{displayed.length !== 1 ? 'es' : ''}</strong> in progress.
              Scores update automatically as the admin updates them.
            </span>
          </div>
        )}

        {displayed.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 24px' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>
              {activeTab === 'Live' ? '📡' : activeTab === 'Upcoming' ? '📅' : '📋'}
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 8 }}>
              No {activeTab} Matches
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
              {activeTab === 'Live'
                ? 'No matches are currently being played. Check upcoming fixtures!'
                : activeTab === 'Upcoming'
                ? 'No upcoming matches scheduled. Check back soon!'
                : 'No completed matches yet.'}
            </p>
            {activeTab === 'Live' && (
              <button onClick={() => setActiveTab('Upcoming')} className="btn-sport btn-sport-primary" style={{ marginTop: 20 }}>
                View Upcoming Fixtures
              </button>
            )}
          </div>
        ) : (
          <>
            {activeTab === 'Completed' ? (
              // Group completed by league
              Object.entries(
                displayed.reduce((acc, m) => {
                  const lid = m.leagueId || 'other';
                  if (!acc[lid]) acc[lid] = [];
                  acc[lid].push(m);
                  return acc;
                }, {})
              ).map(([lid, lMatches]) => {
                const league = getLeague(lid);
                return (
                  <div key={lid} style={{ marginBottom: 32 }}>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16,
                      paddingBottom: 12, borderBottom: '1px solid var(--card-border)',
                    }}>
                      <FaTrophy style={{ color: 'var(--accent-blue)', fontSize: 14 }} />
                      <span style={{ fontWeight: 700, fontSize: 15 }}>{league?.name || 'Other'}</span>
                      <span style={{
                        background: 'var(--card-bg)', border: '1px solid var(--card-border)',
                        padding: '2px 8px', borderRadius: 20, fontSize: 11, color: 'var(--text-muted)',
                      }}>
                        {lMatches.length} results
                      </span>
                    </div>
                    <div className="row g-4">
                      {lMatches.map(m => (
                        <div key={m.id} className="col-12 col-md-6 col-xl-4">
                          <MatchCard
                            match={m}
                            homeTeam={getTeam(m.homeTeamId)}
                            awayTeam={getTeam(m.awayTeamId)}
                            league={getLeague(m.leagueId)}
                            onBook={id => navigate(`/tickets/${id}`)}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="row g-4">
                {displayed.map(m => (
                  <div key={m.id} className="col-12 col-md-6 col-xl-4">
                    <MatchCard
                      match={m}
                      homeTeam={getTeam(m.homeTeamId)}
                      awayTeam={getTeam(m.awayTeamId)}
                      league={getLeague(m.leagueId)}
                      onBook={id => navigate(`/tickets/${id}`)}
                    />
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </UserLayout>
  );
}
