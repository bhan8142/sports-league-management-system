import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import UserLayout from '../../layouts/UserLayout';
import { useLeague } from '../../context/LeagueContext';
import { useMatch } from '../../context/MatchContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/Badge';
import { calculateStandings } from '../../utils/standings';
import {
  FaArrowRight, FaTicketAlt, FaFutbol, FaTrophy, FaUsers, FaCalendarAlt, FaChevronRight
} from 'react-icons/fa';

export default function HomePage() {
  const { leagues, teams } = useLeague();
  const { matches, news } = useMatch();
  const { user } = useAuth();
  const navigate = useNavigate();

  const liveMatches = matches.filter(m => m.status === 'Live');
  const upcomingMatches = matches.filter(m => m.status === 'Upcoming').slice(0, 4);
  const latestNews = [...news].sort((a, b) => new Date(b.publishDate) - new Date(a.publishDate)).slice(0, 3);

  const getTeam = (id) => teams.find(t => t.id === id);

  const standingsLeague = leagues.find(l => l.status === 'Ongoing') || leagues[0];
  const topStandings = standingsLeague
    ? calculateStandings(teams, matches, standingsLeague.id).slice(0, 5)
    : [];

  return (
    <UserLayout>
      {/* HERO */}
      <div className="hero-section">
        <div className="hero-bg-pattern" />
        <div className="hero-content">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <div className="hero-eyebrow">
                <FaFutbol /> Live Season 2024/25
              </div>
              <h1 className="hero-title">
                Your Ultimate<br />
                <span className="accent">Sports League</span><br />
                <span className="accent-orange">Hub</span>
              </h1>
              <p className="hero-subtitle">
                Follow live matches, track standings, discover your favorite teams, and book tickets — all in one premium sports platform.
              </p>
              <div className="hero-actions">
                <button className="btn-sport btn-sport-primary" style={{ padding: '14px 28px', fontSize: 16 }} onClick={() => navigate('/matches')}>
                  <FaFutbol /> View Matches
                </button>
                <button className="btn-sport btn-sport-orange" style={{ padding: '14px 28px', fontSize: 16 }} onClick={() => navigate('/matches')}>
                  <FaTicketAlt /> Book Tickets
                </button>
              </div>
              <div className="hero-stats">
                <div><div className="hero-stat-num">{leagues.length}</div><div className="hero-stat-label">Leagues</div></div>
                <div><div className="hero-stat-num">{teams.length}</div><div className="hero-stat-label">Teams</div></div>
                <div><div className="hero-stat-num">{matches.length}</div><div className="hero-stat-label">Matches</div></div>
                <div><div className="hero-stat-num">{liveMatches.length > 0 ? liveMatches.length + ' LIVE' : 'HD'}</div><div className="hero-stat-label">Live Now</div></div>
              </div>
            </div>
            <div className="col-lg-6 d-none d-lg-block">
              <div style={{ position: 'relative', padding: '30px 20px' }}>
                <div style={{ background: 'rgba(14,165,233,0.08)', border: '1px solid rgba(14,165,233,0.2)', borderRadius: 20, padding: 24, backdropFilter: 'blur(10px)' }}>
                  <div style={{ fontSize: 12, color: 'var(--accent-blue)', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 16 }}>
                    🔴 Live Matches
                  </div>
                  {liveMatches.length > 0 ? liveMatches.map(m => {
                    const ht = getTeam(m.homeTeamId);
                    const at = getTeam(m.awayTeamId);
                    return (
                      <div key={m.id} style={{ background: 'rgba(0,0,0,0.3)', borderRadius: 12, padding: 16, marginBottom: 10 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <div style={{ textAlign: 'center', flex: 1 }}>
                            <img src={ht?.logo} alt="" style={{ width: 40, height: 40, borderRadius: '50%', marginBottom: 6 }} />
                            <div style={{ fontSize: 12, fontWeight: 600 }}>{ht?.shortName}</div>
                          </div>
                          <div style={{ textAlign: 'center', padding: '0 12px' }}>
                            <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700 }}>{m.homeScore} - {m.awayScore}</div>
                            <div style={{ fontSize: 10, color: 'var(--accent-red)' }}>● {m.timer}'</div>
                          </div>
                          <div style={{ textAlign: 'center', flex: 1 }}>
                            <img src={at?.logo} alt="" style={{ width: 40, height: 40, borderRadius: '50%', marginBottom: 6 }} />
                            <div style={{ fontSize: 12, fontWeight: 600 }}>{at?.shortName}</div>
                          </div>
                        </div>
                      </div>
                    );
                  }) : (
                    <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: 14 }}>
                      ⏰ No live matches right now.<br />Check upcoming fixtures!
                    </div>
                  )}
                  <div style={{ marginTop: 16, fontSize: 12, color: 'var(--text-secondary)' }}>
                    <div style={{ fontWeight: 600, marginBottom: 8 }}>Upcoming</div>
                    {upcomingMatches.slice(0, 2).map(m => {
                      const ht = getTeam(m.homeTeamId);
                      const at = getTeam(m.awayTeamId);
                      return (
                        <div key={m.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(30,45,69,0.5)' }}>
                          <span>{ht?.shortName} vs {at?.shortName}</span>
                          <span style={{ color: 'var(--accent-blue)' }}>{m.date} {m.time}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LEAGUES */}
      <div className="user-section">
        <div className="user-section-inner">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">Competition</div>
              <h2 className="section-title-lg">Featured Leagues</h2>
            </div>
            <button className="btn-sport btn-sport-outline" onClick={() => navigate('/leagues')}>View All <FaChevronRight /></button>
          </div>
          <div className="row g-4">
            {leagues.slice(0, 3).map(league => (
              <div key={league.id} className="col-md-4">
                <div className="sp-card" style={{ padding: 24, cursor: 'pointer' }} onClick={() => navigate('/leagues')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                    <img src={league.logo} alt={league.name} style={{ width: 52, height: 52, borderRadius: '50%', border: '2px solid var(--card-border)' }} onError={e => e.target.style.display='none'} />
                    <div>
                      <h5 style={{ fontWeight: 700, fontSize: 16, marginBottom: 2 }}>{league.name}</h5>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{league.sport} • {league.season}</span>
                    </div>
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16, lineHeight: 1.5 }}>{league.description}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <StatusBadge status={league.status} />
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{league.totalTeams} Teams</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* LIVE MATCHES */}
      {liveMatches.length > 0 && (
        <div className="user-section" style={{ background: 'var(--secondary)', borderTop: '1px solid var(--card-border)', borderBottom: '1px solid var(--card-border)' }}>
          <div className="user-section-inner">
            <div className="section-header">
              <div>
                <div className="section-eyebrow" style={{ color: 'var(--accent-red)' }}>● LIVE NOW</div>
                <h2 className="section-title-lg">Live Matches</h2>
              </div>
            </div>
            <div className="row g-4">
              {liveMatches.map(m => {
                const ht = getTeam(m.homeTeamId);
                const at = getTeam(m.awayTeamId);
                const league = leagues.find(l => l.id === m.leagueId);
                return (
                  <div key={m.id} className="col-md-6 col-xl-4">
                    <div className="match-card" style={{ borderColor: 'rgba(239,68,68,0.3)' }}>
                      <div className="match-card-header">
                        <span className="match-card-league">{league?.name}</span>
                        <StatusBadge status="Live" />
                      </div>
                      <div className="match-teams">
                        <div className="match-team">
                          <img src={ht?.logo} alt={ht?.name} className="team-logo" onError={e => e.target.style.display='none'} />
                          <span className="match-team-name">{ht?.name}</span>
                        </div>
                        <div className="match-score-box">
                          <div className="match-score" style={{ color: 'var(--accent-red)' }}>{m.homeScore} - {m.awayScore}</div>
                          <div style={{ fontSize: 12, color: 'var(--accent-red)' }}>● {m.timer}'</div>
                        </div>
                        <div className="match-team">
                          <img src={at?.logo} alt={at?.name} className="team-logo" onError={e => e.target.style.display='none'} />
                          <span className="match-team-name">{at?.name}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* UPCOMING MATCHES */}
      <div className="user-section">
        <div className="user-section-inner">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">Coming Up</div>
              <h2 className="section-title-lg">Upcoming Fixtures</h2>
            </div>
            <button className="btn-sport btn-sport-outline" onClick={() => navigate('/matches')}>All Matches <FaChevronRight /></button>
          </div>
          <div className="row g-3">
            {upcomingMatches.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>No upcoming matches scheduled.</div>
            ) : upcomingMatches.map(m => {
              const ht = getTeam(m.homeTeamId);
              const at = getTeam(m.awayTeamId);
              const league = leagues.find(l => l.id === m.leagueId);
              return (
                <div key={m.id} className="col-md-6">
                  <div className="match-card">
                    <div className="match-card-header">
                      <span className="match-card-league">{league?.name}</span>
                      <StatusBadge status="Upcoming" />
                    </div>
                    <div className="match-teams">
                      <div className="match-team">
                        <img src={ht?.logo} alt="" className="team-logo" onError={e => e.target.style.display='none'} />
                        <span className="match-team-name">{ht?.name}</span>
                      </div>
                      <div className="match-score-box">
                        <div className="match-vs">vs</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{m.time}</div>
                      </div>
                      <div className="match-team">
                        <img src={at?.logo} alt="" className="team-logo" onError={e => e.target.style.display='none'} />
                        <span className="match-team-name">{at?.name}</span>
                      </div>
                    </div>
                    <div className="match-card-footer">
                      <div className="match-meta"><FaCalendarAlt size={12} /> {m.date} • {m.venue}</div>
                      <button className="btn-sport btn-sport-orange btn-sport-sm" onClick={() => navigate(`/tickets/${m.id}`)}>
                        <FaTicketAlt /> Book Tickets
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* STANDINGS PREVIEW */}
      {standingsLeague && topStandings.length > 0 && (
        <div className="user-section" style={{ background: 'var(--secondary)', borderTop: '1px solid var(--card-border)', borderBottom: '1px solid var(--card-border)' }}>
          <div className="user-section-inner">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">League Table</div>
                <h2 className="section-title-lg">{standingsLeague?.name} Standings</h2>
              </div>
              <button className="btn-sport btn-sport-outline" onClick={() => navigate('/standings')}>Full Table <FaChevronRight /></button>
            </div>
            <div className="sp-table-wrap">
              <table className="sp-table">
                <thead><tr><th>#</th><th>Team</th><th style={{ textAlign: 'center' }}>P</th><th style={{ textAlign: 'center' }}>W</th><th style={{ textAlign: 'center' }}>D</th><th style={{ textAlign: 'center' }}>L</th><th style={{ textAlign: 'center' }}>GD</th><th style={{ textAlign: 'center' }}>Pts</th></tr></thead>
                <tbody>
                  {topStandings.map((s, i) => {
                    const team = teams.find(t => t.id === s.teamId);
                    return (
                      <tr key={s.teamId}>
                        <td style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, color: i === 0 ? 'var(--accent-orange)' : 'var(--text-muted)' }}>{i + 1}</td>
                        <td><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><img src={team?.logo} alt="" style={{ width: 24, height: 24, borderRadius: '50%' }} /><span style={{ fontWeight: 600, fontSize: 14 }}>{team?.name}</span></div></td>
                        <td style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>{s.played}</td>
                        <td style={{ textAlign: 'center', color: 'var(--accent-green)', fontWeight: 600 }}>{s.won}</td>
                        <td style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>{s.drawn}</td>
                        <td style={{ textAlign: 'center', color: 'var(--accent-red)', fontWeight: 600 }}>{s.lost}</td>
                        <td style={{ textAlign: 'center', fontWeight: 600, color: s.goalDifference >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>{s.goalDifference > 0 ? '+' : ''}{s.goalDifference}</td>
                        <td style={{ textAlign: 'center' }}><span style={{ background: 'var(--gradient-blue)', color: '#fff', fontFamily: 'var(--font-display)', fontWeight: 700, padding: '3px 10px', borderRadius: 6 }}>{s.points}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* NEWS */}
      <div className="user-section">
        <div className="user-section-inner">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">Latest Updates</div>
              <h2 className="section-title-lg">Sports News</h2>
            </div>
            <button className="btn-sport btn-sport-outline" onClick={() => navigate('/news')}>All News <FaChevronRight /></button>
          </div>
          <div className="row g-4">
            {latestNews.map(article => (
              <div key={article.id} className="col-md-4">
                <div className="sp-card" style={{ padding: 0, overflow: 'hidden', cursor: 'pointer' }} onClick={() => navigate('/news')}>
                  <div style={{ height: 200, overflow: 'hidden', background: 'var(--secondary)' }}>
                    <img src={article.image} alt={article.title} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s ease' }}
                      onMouseEnter={e => e.target.style.transform = 'scale(1.05)'}
                      onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                      onError={e => e.target.src = 'https://images.unsplash.com/photo-1540747913346-19212a4cf528?w=800&q=80'} />
                  </div>
                  <div style={{ padding: 20 }}>
                    <div style={{ fontSize: 11, color: 'var(--accent-blue)', fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8 }}>{article.category}</div>
                    <h5 style={{ fontWeight: 700, fontSize: 16, lineHeight: 1.4, marginBottom: 10 }}>{article.title}</h5>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 12 }}>{article.summary}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)' }}>
                      <span>By {article.author}</span>
                      <span>{article.publishDate}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* TICKET PROMO */}
      <div style={{ background: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 50%, #7c3aed 100%)', padding: '60px 24px' }}>
        <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 20 }}>🎫</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 40, fontWeight: 700, marginBottom: 16 }}>Book Your Seats Now!</h2>
          <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.8)', marginBottom: 32, maxWidth: 500, margin: '0 auto 32px' }}>
            Don't miss the action! Get your tickets for upcoming matches — General, Premium, and VIP packages available.
          </p>
          <button className="btn-sport btn-sport-orange" style={{ padding: '16px 36px', fontSize: 18 }} onClick={() => navigate('/matches')}>
            <FaTicketAlt /> Browse & Book Tickets
          </button>
        </div>
      </div>
    </UserLayout>
  );
}
