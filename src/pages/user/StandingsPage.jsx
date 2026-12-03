import React, { useState, useMemo } from 'react';
import UserLayout from '../../layouts/UserLayout';
import { useLeague } from '../../context/LeagueContext';
import { useMatch } from '../../context/MatchContext';
import { calculateStandings } from '../../utils/standings';
import { FaTrophy, FaMedal, FaChevronDown } from 'react-icons/fa';

const RANK_STYLES = {
  1: { borderColor: '#ffd700', bg: 'rgba(255,215,0,0.08)', label: 'gold' },
  2: { borderColor: '#c0c0c0', bg: 'rgba(192,192,192,0.07)', label: 'silver' },
  3: { borderColor: '#cd7f32', bg: 'rgba(205,127,50,0.08)', label: 'bronze' },
};

const FORM_COLORS = {
  W: { bg: '#16a34a', text: '#fff' },
  D: { bg: '#ca8a04', text: '#fff' },
  L: { bg: '#dc2626', text: '#fff' },
};

function FormPill({ result }) {
  const style = FORM_COLORS[result] || { bg: '#475569', text: '#fff' };
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 22,
        height: 22,
        borderRadius: 4,
        fontSize: 11,
        fontWeight: 700,
        background: style.bg,
        color: style.text,
        marginRight: 2,
      }}
    >
      {result}
    </span>
  );
}

function getFormGuide(teamId, matches, limit = 5) {
  const played = matches
    .filter(
      m =>
        (m.homeTeamId === teamId || m.awayTeamId === teamId) &&
        m.status === 'Completed'
    )
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, limit);

  return played.map(m => {
    const isHome = m.homeTeamId === teamId;
    const myScore = isHome ? m.homeScore : m.awayScore;
    const theirScore = isHome ? m.awayScore : m.homeScore;
    if (myScore > theirScore) return 'W';
    if (myScore === theirScore) return 'D';
    return 'L';
  });
}

export default function StandingsPage() {
  const { leagues, teams } = useLeague();
  const { matches } = useMatch();
  const [selectedLeagueId, setSelectedLeagueId] = useState('');

  const activeLeagueId = selectedLeagueId || (leagues && leagues[0]?.id) || '';

  const standings = useMemo(() => {
    if (!activeLeagueId) return [];
    return calculateStandings(teams, matches, activeLeagueId);
  }, [teams, matches, activeLeagueId]);

  const teamsMap = useMemo(() => {
    const m = {};
    (teams || []).forEach(t => { m[t.id] = t; });
    return m;
  }, [teams]);

  return (
    <UserLayout>
      <div style={{ background: '#0f172a', minHeight: '100vh', paddingBottom: 60 }}>
        {/* Page Header */}
        <div
          style={{
            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            borderBottom: '1px solid #1e293b',
            padding: '48px 0 32px',
          }}
        >
          <div className="container">
            <div className="d-flex align-items-center gap-3 mb-2">
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: 'linear-gradient(135deg, #0ea5e9, #0284c7)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <FaTrophy style={{ color: '#fff', fontSize: 22 }} />
              </div>
              <div>
                <h1 style={{ color: '#f1f5f9', fontWeight: 800, fontSize: 32, margin: 0 }}>
                  League Standings
                </h1>
                <p style={{ color: '#94a3b8', margin: 0, fontSize: 15 }}>
                  Current season rankings and statistics
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="container" style={{ marginTop: 32 }}>
          {/* League Selector */}
          <div className="row mb-4">
            <div className="col-md-4">
              <label style={{ color: '#94a3b8', fontSize: 13, marginBottom: 6, display: 'block' }}>
                Select League
              </label>
              <div style={{ position: 'relative' }}>
                <select
                  className="form-select"
                  value={activeLeagueId}
                  onChange={e => setSelectedLeagueId(e.target.value)}
                  style={{
                    background: '#1e293b',
                    border: '1px solid #334155',
                    color: '#f1f5f9',
                    borderRadius: 10,
                    padding: '10px 16px',
                    fontSize: 15,
                    appearance: 'none',
                  }}
                >
                  {(leagues || []).map(league => (
                    <option key={league.id} value={league.id}>
                      {league.name}
                    </option>
                  ))}
                </select>
                <FaChevronDown
                  style={{
                    position: 'absolute',
                    right: 14,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#64748b',
                    pointerEvents: 'none',
                    fontSize: 12,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Standings Table */}
          {standings.length === 0 ? (
            <div
              style={{
                background: '#1e293b',
                borderRadius: 16,
                padding: 60,
                textAlign: 'center',
                color: '#64748b',
              }}
            >
              <FaTrophy style={{ fontSize: 48, marginBottom: 16, opacity: 0.3 }} />
              <p style={{ fontSize: 18, margin: 0 }}>No standings data available</p>
              <p style={{ fontSize: 14, marginTop: 8 }}>Standings will appear once matches are played.</p>
            </div>
          ) : (
            <div
              style={{
                background: '#1e293b',
                borderRadius: 16,
                overflow: 'hidden',
                boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
                border: '1px solid #334155',
              }}
            >
              {/* Table header bar */}
              <div
                style={{
                  background: '#0f172a',
                  padding: '16px 20px',
                  borderBottom: '1px solid #334155',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <FaMedal style={{ color: '#0ea5e9', fontSize: 16 }} />
                <span style={{ color: '#f1f5f9', fontWeight: 600, fontSize: 15 }}>
                  {(leagues || []).find(l => l.id === activeLeagueId)?.name || 'League'} — Season Table
                </span>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 700 }}>
                  <thead>
                    <tr style={{ background: '#0f172a' }}>
                      {['#', 'Team', 'P', 'W', 'D', 'L', 'GF', 'GA', 'GD', 'Pts', 'Form'].map(
                        (col, i) => (
                          <th
                            key={col}
                            style={{
                              color: '#64748b',
                              fontSize: 11,
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              letterSpacing: '0.08em',
                              padding: '12px 14px',
                              textAlign: i === 1 ? 'left' : 'center',
                              borderBottom: '1px solid #334155',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {col}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {standings.map((row, index) => {
                      const rank = index + 1;
                      const rankStyle = RANK_STYLES[rank] || {};
                      const team = teamsMap[row.teamId] || {};
                      const form = getFormGuide(row.teamId, matches || []);
                      const isTop3 = rank <= 3;

                      return (
                        <tr
                          key={row.teamId}
                          style={{
                            background: isTop3 ? rankStyle.bg : 'transparent',
                            borderBottom: '1px solid #1e3a5f22',
                            transition: 'background 0.15s',
                          }}
                          onMouseEnter={e => {
                            e.currentTarget.style.background = isTop3
                              ? rankStyle.bg
                              : 'rgba(14,165,233,0.05)';
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.background = isTop3 ? rankStyle.bg : 'transparent';
                          }}
                        >
                          {/* Rank */}
                          <td
                            style={{
                              padding: '14px 14px',
                              textAlign: 'center',
                              borderLeft: isTop3 ? `3px solid ${rankStyle.borderColor}` : '3px solid transparent',
                            }}
                          >
                            <span
                              style={{
                                color: isTop3 ? rankStyle.borderColor : '#64748b',
                                fontWeight: 700,
                                fontSize: 14,
                              }}
                            >
                              {rank}
                            </span>
                          </td>

                          {/* Team */}
                          <td style={{ padding: '14px 14px' }}>
                            <div className="d-flex align-items-center gap-2">
                              <img
                                src={
                                  team.logo ||
                                  `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(team.name || row.teamId)}`
                                }
                                alt={team.name || 'Team'}
                                style={{
                                  width: 28,
                                  height: 28,
                                  borderRadius: 6,
                                  objectFit: 'cover',
                                  background: '#0f172a',
                                  flexShrink: 0,
                                }}
                                onError={e => {
                                  e.target.src = `https://api.dicebear.com/7.x/identicon/svg?seed=${row.teamId}`;
                                }}
                              />
                              <span style={{ color: '#f1f5f9', fontWeight: 600, fontSize: 14, whiteSpace: 'nowrap' }}>
                                {team.name || 'Unknown Team'}
                              </span>
                            </div>
                          </td>

                          {/* Stats */}
                          {[
                            row.played,
                            row.won,
                            row.drawn,
                            row.lost,
                            row.goalsFor,
                            row.goalsAgainst,
                            row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference,
                          ].map((val, i) => (
                            <td
                              key={i}
                              style={{
                                padding: '14px 14px',
                                textAlign: 'center',
                                color: '#94a3b8',
                                fontSize: 14,
                              }}
                            >
                              {val}
                            </td>
                          ))}

                          {/* Points */}
                          <td style={{ padding: '14px 14px', textAlign: 'center' }}>
                            <span
                              style={{
                                background: 'rgba(14,165,233,0.15)',
                                color: '#0ea5e9',
                                fontWeight: 800,
                                fontSize: 14,
                                borderRadius: 6,
                                padding: '3px 10px',
                              }}
                            >
                              {row.points}
                            </span>
                          </td>

                          {/* Form Guide */}
                          <td style={{ padding: '14px 14px', textAlign: 'center' }}>
                            <div className="d-flex align-items-center justify-content-center gap-1">
                              {form.length === 0 ? (
                                <span style={{ color: '#475569', fontSize: 12 }}>—</span>
                              ) : (
                                form.map((r, fi) => <FormPill key={fi} result={r} />)
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Legend */}
              <div
                style={{
                  padding: '14px 20px',
                  borderTop: '1px solid #334155',
                  display: 'flex',
                  gap: 20,
                  flexWrap: 'wrap',
                }}
              >
                {[
                  { color: '#ffd700', label: '1st Place' },
                  { color: '#c0c0c0', label: '2nd Place' },
                  { color: '#cd7f32', label: '3rd Place' },
                ].map(item => (
                  <div key={item.label} className="d-flex align-items-center gap-2">
                    <div
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: 2,
                        background: item.color,
                      }}
                    />
                    <span style={{ color: '#64748b', fontSize: 12 }}>{item.label}</span>
                  </div>
                ))}
                <div className="d-flex align-items-center gap-2 ms-auto">
                  <span style={{ color: '#64748b', fontSize: 12 }}>Form (last 5):</span>
                  {['W', 'D', 'L'].map(r => (
                    <FormPill key={r} result={r} />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </UserLayout>
  );
}
