import { useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import { useLeague } from '../../context/LeagueContext';
import { useMatch } from '../../context/MatchContext';
import { calculateStandings } from '../../utils/standings';

export default function AdminStandings() {
  const { leagues, teams } = useLeague();
  const { matches } = useMatch();
  const [selectedLeague, setSelectedLeague] = useState(leagues[0]?.id || '');

  const standings = selectedLeague ? calculateStandings(teams, matches, selectedLeague) : [];

  const getTeam = (id) => teams.find(t => t.id === id);

  const posColor = (i) => {
    if (i === 0) return '#f97316';
    if (i === 1) return '#94a3b8';
    if (i === 2) return '#cd7f32';
    return 'var(--text-muted)';
  };

  return (
    <AdminLayout title="League Standings">
      <div className="page-header">
        <div>
          <h2 className="section-title">League Standings</h2>
          <p className="section-subtitle">Automatically calculated from match results</p>
        </div>
        <select className="filter-select" value={selectedLeague} onChange={e => setSelectedLeague(e.target.value)}>
          {leagues.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </div>

      {!selectedLeague ? (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 60 }}>Select a league to view standings</div>
      ) : (
        <div className="sp-table-wrap">
          <table className="sp-table">
            <thead>
              <tr>
                <th style={{ width: 50 }}>#</th>
                <th>Team</th>
                <th style={{ textAlign: 'center' }}>P</th>
                <th style={{ textAlign: 'center' }}>W</th>
                <th style={{ textAlign: 'center' }}>D</th>
                <th style={{ textAlign: 'center' }}>L</th>
                <th style={{ textAlign: 'center' }}>GF</th>
                <th style={{ textAlign: 'center' }}>GA</th>
                <th style={{ textAlign: 'center' }}>GD</th>
                <th style={{ textAlign: 'center', color: 'var(--accent-blue)' }}>Pts</th>
              </tr>
            </thead>
            <tbody>
              {standings.map((s, i) => {
                const team = getTeam(s.teamId);
                return (
                  <tr key={s.teamId} style={{ background: i === 0 ? 'rgba(249,115,22,0.05)' : 'transparent' }}>
                    <td>
                      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, color: posColor(i) }}>
                        {i + 1}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {team?.logo && <img src={team.logo} alt={team.name} className="team-logo-sm" onError={e => e.target.style.display='none'} />}
                        <span style={{ fontWeight: 600, fontSize: 14 }}>{team?.name || 'Unknown'}</span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'center', color: 'var(--text-secondary)', fontWeight: 500 }}>{s.played}</td>
                    <td style={{ textAlign: 'center', color: 'var(--accent-green)', fontWeight: 600 }}>{s.won}</td>
                    <td style={{ textAlign: 'center', color: 'var(--text-secondary)', fontWeight: 500 }}>{s.drawn}</td>
                    <td style={{ textAlign: 'center', color: 'var(--accent-red)', fontWeight: 600 }}>{s.lost}</td>
                    <td style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>{s.goalsFor}</td>
                    <td style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>{s.goalsAgainst}</td>
                    <td style={{ textAlign: 'center', fontWeight: 600, color: s.goalDifference >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                      {s.goalDifference > 0 ? '+' : ''}{s.goalDifference}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ background: 'var(--gradient-blue)', color: '#fff', fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, padding: '3px 10px', borderRadius: 6 }}>
                        {s.points}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {standings.length === 0 && (
                <tr><td colSpan={10} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>No standings data yet. Add completed matches to see standings.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <div style={{ marginTop: 20, display: 'flex', gap: 20, flexWrap: 'wrap', fontSize: 12, color: 'var(--text-muted)' }}>
        <span>P = Played</span><span>W = Won</span><span>D = Drawn</span><span>L = Lost</span>
        <span>GF = Goals For</span><span>GA = Goals Against</span><span>GD = Goal Difference</span><span>Pts = Points</span>
      </div>
    </AdminLayout>
  );
}
