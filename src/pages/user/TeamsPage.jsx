import { useState, useMemo } from 'react';
import UserLayout from '../../layouts/UserLayout';
import { useLeague } from '../../context/LeagueContext';
import {
  FaSearch, FaUsers, FaUserTie, FaMapMarkerAlt, FaFilter,
  FaTimes, FaChevronRight, FaShieldAlt, FaFutbol,
  FaCheckCircle, FaMinus, FaTimesCircle,
} from 'react-icons/fa';

function TeamModal({ team, league, players, onClose }) {
  const teamPlayers = players.filter(p => p.teamId === team.id);

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#0f172a', border: '1px solid var(--card-border)',
          borderRadius: 20, width: '100%', maxWidth: 680, maxHeight: '90vh',
          overflow: 'hidden', display: 'flex', flexDirection: 'column',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div style={{
          padding: '24px 28px', borderBottom: '1px solid var(--card-border)',
          display: 'flex', alignItems: 'flex-start', gap: 16,
        }}>
          <img
            src={team.logo || `https://api.dicebear.com/7.x/identicon/svg?seed=${team.id}`}
            alt={team.name}
            style={{ width: 72, height: 72, borderRadius: 14, border: '2px solid var(--card-border)', objectFit: 'cover', flexShrink: 0 }}
            onError={e => { e.target.src = `https://api.dicebear.com/7.x/identicon/svg?seed=${team.name}`; }}
          />
          <div style={{ flex: 1 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, marginBottom: 4 }}>{team.name}</h2>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, color: 'var(--accent-blue)' }}>{league?.name || 'Unknown League'}</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-muted)' }}>
                <FaMapMarkerAlt /> {team.city || 'Unknown City'}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 36, height: 36, borderRadius: 10, border: '1px solid var(--card-border)',
              background: 'var(--card-bg)', color: 'var(--text-secondary)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0,
            }}
          >
            <FaTimes />
          </button>
        </div>

        <div style={{ overflow: 'auto', flex: 1 }}>
          {/* Stats */}
          <div style={{ padding: '20px 28px', borderBottom: '1px solid var(--card-border)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
              {[
                { label: 'Played', value: (team.wins || 0) + (team.draws || 0) + (team.losses || 0), color: 'var(--text-primary)' },
                { label: 'Wins', value: team.wins || 0, color: '#10b981', icon: <FaCheckCircle /> },
                { label: 'Draws', value: team.draws || 0, color: '#f59e0b', icon: <FaMinus /> },
                { label: 'Losses', value: team.losses || 0, color: '#ef4444', icon: <FaTimesCircle /> },
              ].map(stat => (
                <div key={stat.label} style={{
                  background: 'var(--card-bg)', borderRadius: 12, padding: '14px 10px', textAlign: 'center',
                  border: '1px solid var(--card-border)',
                }}>
                  {stat.icon && <div style={{ color: stat.color, fontSize: 18, marginBottom: 6 }}>{stat.icon}</div>}
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, color: stat.color }}>
                    {stat.value}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Info */}
          <div style={{ padding: '20px 28px', borderBottom: '1px solid var(--card-border)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <InfoRow icon={<FaUserTie />} label="Coach" value={team.coach || 'TBA'} />
              <InfoRow icon={<FaMapMarkerAlt />} label="City" value={team.city || 'TBA'} />
              <InfoRow icon={<FaUsers />} label="Players" value={team.totalPlayers || teamPlayers.length} />
              <InfoRow icon={<FaShieldAlt />} label="League" value={league?.name || 'TBA'} />
            </div>
            {team.description && (
              <p style={{ marginTop: 14, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, margin: '14px 0 0' }}>
                {team.description}
              </p>
            )}
          </div>

          {/* Players */}
          <div style={{ padding: '20px 28px' }}>
            <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              <FaFutbol style={{ color: 'var(--accent-blue)' }} /> Squad ({teamPlayers.length} players)
            </h4>
            {teamPlayers.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 24, fontSize: 13 }}>
                No players registered yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {teamPlayers.map(player => (
                  <div key={player.id} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    background: 'var(--card-bg)', borderRadius: 10, padding: '10px 14px',
                    border: '1px solid var(--card-border)',
                  }}>
                    <img
                      src={player.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${player.id}`}
                      alt={player.name}
                      style={{ width: 36, height: 36, borderRadius: '50%', border: '1px solid var(--card-border)' }}
                      onError={e => { e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${player.name}`; }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{player.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{player.position || 'Player'}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 16, fontSize: 12 }}>
                      <span style={{ color: '#10b981' }}>⚽ {player.goals || 0}</span>
                      <span style={{ color: 'var(--accent-blue)' }}>🎯 {player.assists || 0}</span>
                      <span style={{ color: 'var(--text-muted)' }}>🎮 {player.matchesPlayed || 0}</span>
                    </div>
                    <span style={{
                      background: 'rgba(14,165,233,0.1)', color: 'var(--accent-blue)',
                      border: '1px solid rgba(14,165,233,0.2)', padding: '2px 8px',
                      borderRadius: 6, fontSize: 11, fontWeight: 600,
                    }}>
                      #{player.number || '—'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(14,165,233,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-blue)', fontSize: 14, flexShrink: 0 }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</div>
        <div style={{ fontSize: 14, fontWeight: 600 }}>{value}</div>
      </div>
    </div>
  );
}

export default function TeamsPage() {
  const { teams, leagues, players } = useLeague();
  const [search, setSearch] = useState('');
  const [leagueFilter, setLeagueFilter] = useState('all');
  const [selectedTeam, setSelectedTeam] = useState(null);

  const filtered = useMemo(() => {
    return teams.filter(t => {
      const matchSearch = t.name?.toLowerCase().includes(search.toLowerCase()) ||
        t.city?.toLowerCase().includes(search.toLowerCase()) ||
        t.coach?.toLowerCase().includes(search.toLowerCase());
      const matchLeague = leagueFilter === 'all' || t.leagueId === leagueFilter;
      return matchSearch && matchLeague;
    });
  }, [teams, search, leagueFilter]);

  const getLeague = id => leagues.find(l => l.id === id);
  const getPlayerCount = teamId => players.filter(p => p.teamId === teamId).length;

  const modalTeam = selectedTeam ? teams.find(t => t.id === selectedTeam) : null;
  const modalLeague = modalTeam ? getLeague(modalTeam.leagueId) : null;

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
              width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #f97316, #fb923c)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 20,
            }}>
              <FaShieldAlt />
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--accent-orange)', marginBottom: 2 }}>
                Clubs
              </div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 700, margin: 0 }}>Teams</h1>
            </div>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 15, margin: '8px 0 0', maxWidth: 500 }}>
            Browse all registered clubs and teams. Click any card to explore the full roster and stats.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div style={{ background: 'var(--secondary)', borderBottom: '1px solid var(--card-border)', padding: '20px 24px' }}>
        <div style={{ maxWidth: 1400, margin: '0 auto', display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 340 }}>
            <FaSearch style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 14 }} />
            <input
              type="text"
              placeholder="Search teams, cities, coaches..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%', background: 'var(--card-bg)', border: '1px solid var(--card-border)',
                borderRadius: 10, padding: '10px 14px 10px 40px', color: 'var(--text-primary)', fontSize: 14, outline: 'none',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--accent-blue)'}
              onBlur={e => e.target.style.borderColor = 'var(--card-border)'}
            />
          </div>

          {/* League filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FaFilter style={{ color: 'var(--text-muted)', fontSize: 12 }} />
            <select
              value={leagueFilter}
              onChange={e => setLeagueFilter(e.target.value)}
              style={{
                background: 'var(--card-bg)', border: '1px solid var(--card-border)',
                borderRadius: 10, padding: '10px 14px', color: 'var(--text-primary)', fontSize: 13,
                outline: 'none', cursor: 'pointer',
              }}
            >
              <option value="all">All Leagues</option>
              {leagues.map(l => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>

          <span style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--text-muted)' }}>
            {filtered.length} team{filtered.length !== 1 ? 's' : ''} found
          </span>
        </div>
      </div>

      {/* Teams Grid */}
      <div className="user-page">
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 24px' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>🛡️</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 8 }}>No Teams Found</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Try adjusting your search or select a different league.</p>
            <button onClick={() => { setSearch(''); setLeagueFilter('all'); }} className="btn-sport btn-sport-outline" style={{ marginTop: 20 }}>
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="row g-4">
            {filtered.map(team => {
              const league = getLeague(team.leagueId);
              const playerCount = getPlayerCount(team.id);
              const played = (team.wins || 0) + (team.draws || 0) + (team.losses || 0);
              return (
                <div key={team.id} className="col-6 col-md-6 col-xl-3">
                  <div
                    onClick={() => setSelectedTeam(team.id)}
                    style={{
                      background: 'var(--card-bg)', border: '1px solid var(--card-border)',
                      borderRadius: 16, padding: 20, cursor: 'pointer', transition: 'all 0.25s', height: '100%',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(249,115,22,0.4)'; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(249,115,22,0.1)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--card-border)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                  >
                    {/* Logo + Name */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 16 }}>
                      <div style={{ position: 'relative', marginBottom: 12 }}>
                        <img
                          src={team.logo || `https://api.dicebear.com/7.x/identicon/svg?seed=${team.id}`}
                          alt={team.name}
                          style={{ width: 72, height: 72, borderRadius: 16, border: '2px solid var(--card-border)', objectFit: 'cover' }}
                          onError={e => { e.target.src = `https://api.dicebear.com/7.x/identicon/svg?seed=${team.name}`; }}
                        />
                      </div>
                      <h4 style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, textAlign: 'center', marginBottom: 4 }}>
                        {team.name}
                      </h4>
                      <span style={{
                        background: 'rgba(14,165,233,0.1)', color: 'var(--accent-blue)',
                        border: '1px solid rgba(14,165,233,0.2)', padding: '2px 10px', borderRadius: 20, fontSize: 10, fontWeight: 600,
                      }}>
                        {league?.name || 'No League'}
                      </span>
                    </div>

                    {/* Info */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 }}>
                      {team.city && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
                          <FaMapMarkerAlt style={{ color: 'var(--accent-orange)', flexShrink: 0 }} />
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{team.city}</span>
                        </div>
                      )}
                      {team.coach && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
                          <FaUserTie style={{ color: 'var(--accent-blue)', flexShrink: 0 }} />
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{team.coach}</span>
                        </div>
                      )}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
                        <FaUsers style={{ color: '#10b981', flexShrink: 0 }} />
                        <span>{playerCount} players</span>
                      </div>
                    </div>

                    {/* Record */}
                    <div style={{
                      display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: 4, background: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: 10,
                    }}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: '#10b981' }}>{team.wins || 0}</div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>W</div>
                      </div>
                      <div style={{ textAlign: 'center', borderLeft: '1px solid var(--card-border)', borderRight: '1px solid var(--card-border)' }}>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: '#f59e0b' }}>{team.draws || 0}</div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>D</div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: '#ef4444' }}>{team.losses || 0}</div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>L</div>
                      </div>
                    </div>

                    <div style={{ marginTop: 12, textAlign: 'center', fontSize: 11, color: 'var(--text-muted)' }}>
                      {played} games played • Click to see roster <FaChevronRight style={{ fontSize: 9 }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Team Detail Modal */}
      {modalTeam && (
        <TeamModal
          team={modalTeam}
          league={modalLeague}
          players={players}
          onClose={() => setSelectedTeam(null)}
        />
      )}
    </UserLayout>
  );
}
