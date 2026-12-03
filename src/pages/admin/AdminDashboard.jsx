import { useMemo } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import StatCard from '../../components/admin/StatCard';
import { useLeague } from '../../context/LeagueContext';
import { useMatch } from '../../context/MatchContext';
import { useTicket } from '../../context/TicketContext';
import { StatusBadge } from '../../components/common/Badge';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts';
import {
  FaTrophy, FaUsers, FaUserAlt, FaCalendarAlt, FaClock, FaCheckCircle, FaTicketAlt
} from 'react-icons/fa';

const COLORS = ['#0ea5e9', '#f97316', '#22c55e', '#a855f7', '#eab308', '#ef4444'];

export default function AdminDashboard() {
  const { leagues, teams, players } = useLeague();
  const { matches } = useMatch();
  const { tickets, getTotalRevenue } = useTicket();
  const navigate = useNavigate();

  const stats = useMemo(() => ({
    leagues: leagues.length,
    teams: teams.length,
    players: players.length,
    totalMatches: matches.length,
    upcoming: matches.filter(m => m.status === 'Upcoming').length,
    live: matches.filter(m => m.status === 'Live').length,
    completed: matches.filter(m => m.status === 'Completed').length,
    ticketsSold: tickets.filter(t => t.status === 'Approved').reduce((s, t) => s + t.quantity, 0),
    revenue: getTotalRevenue(),
  }), [leagues, teams, players, matches, tickets]);

  const leagueChartData = leagues.map(l => ({
    name: l.name.split(' ').slice(0, 2).join(' '),
    teams: teams.filter(t => t.leagueId === l.id).length,
    matches: matches.filter(m => m.leagueId === l.id).length,
  }));

  const ticketChartData = [
    { name: 'Approved', value: tickets.filter(t => t.status === 'Approved').length },
    { name: 'Pending', value: tickets.filter(t => t.status === 'Pending').length },
    { name: 'Cancelled', value: tickets.filter(t => t.status === 'Cancelled').length },
  ].filter(d => d.value > 0);

  const recentMatches = [...matches].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) return (
      <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: 8, padding: '10px 14px', fontSize: 13 }}>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>{label}</p>
        {payload.map(p => <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</p>)}
      </div>
    );
    return null;
  };

  return (
    <AdminLayout title="Dashboard">
      {/* Stats Row */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <StatCard icon={<FaTrophy />} label="Total Leagues" value={stats.leagues} gradient="linear-gradient(135deg, #0ea5e9, #2563eb)" change={5} />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard icon={<FaUsers />} label="Total Teams" value={stats.teams} gradient="linear-gradient(135deg, #f97316, #ef4444)" change={8} />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard icon={<FaUserAlt />} label="Total Players" value={stats.players} gradient="linear-gradient(135deg, #a855f7, #7c3aed)" change={12} />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard icon={<FaCalendarAlt />} label="Total Matches" value={stats.totalMatches} gradient="linear-gradient(135deg, #22c55e, #16a34a)" change={3} />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard icon={<FaClock />} label="Upcoming" value={stats.upcoming} gradient="linear-gradient(135deg, #0ea5e9, #0284c7)" />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard icon={<span style={{ color: '#ef4444', fontSize: 22 }}>●</span>} label="Live Now" value={stats.live} gradient="linear-gradient(135deg, #ef4444, #dc2626)" />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard icon={<FaCheckCircle />} label="Completed" value={stats.completed} gradient="linear-gradient(135deg, #22c55e, #16a34a)" />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard icon={<FaTicketAlt />} label="Tickets Sold" value={stats.ticketsSold} gradient="linear-gradient(135deg, #eab308, #ca8a04)" change={15} />
        </div>
      </div>

      {/* Charts Row */}
      <div className="row g-3 mb-4">
        <div className="col-lg-8">
          <div className="sp-card" style={{ padding: 24 }}>
            <h6 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 20 }}>League Overview</h6>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={leagueChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,45,69,0.5)" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 13 }} />
                <Bar dataKey="teams" name="Teams" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                <Bar dataKey="matches" name="Matches" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="sp-card" style={{ padding: 24, height: '100%' }}>
            <h6 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Ticket Status</h6>
            {ticketChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={ticketChartData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                    {ticketChartData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 13 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', paddingTop: 60 }}>No ticket data</div>
            )}
            <div style={{ textAlign: 'center', marginTop: 12 }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, color: 'var(--accent-green)' }}>
                ${stats.revenue.toLocaleString()}
              </span>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Total Revenue</div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Matches */}
      <div className="row g-3">
        <div className="col-lg-8">
          <div className="sp-card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h6 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700 }}>Recent Matches</h6>
              <button className="btn-sport btn-sport-outline btn-sport-sm" onClick={() => navigate('/admin/matches')}>View All</button>
            </div>
            <div className="sp-table-wrap">
              <table className="sp-table">
                <thead>
                  <tr>
                    <th>Match</th>
                    <th>Date</th>
                    <th>Score</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentMatches.map(match => {
                    const { teams } = useLeague ? {} : {};
                    return (
                      <tr key={match.id}>
                        <td>
                          <MatchTeamsCell matchId={match.id} homeId={match.homeTeamId} awayId={match.awayTeamId} />
                        </td>
                        <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{match.date}</td>
                        <td>
                          {match.homeScore !== null
                            ? <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16 }}>{match.homeScore} - {match.awayScore}</span>
                            : <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>vs</span>
                          }
                        </td>
                        <td><StatusBadge status={match.status} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="sp-card" style={{ padding: 24 }}>
            <h6 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Quick Actions</h6>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: 'Add League', path: '/admin/leagues', icon: '🏆', color: '#0ea5e9' },
                { label: 'Add Team', path: '/admin/teams', icon: '👥', color: '#f97316' },
                { label: 'Schedule Match', path: '/admin/matches', icon: '📅', color: '#22c55e' },
                { label: 'Update Live Score', path: '/admin/live-scores', icon: '📡', color: '#ef4444' },
                { label: 'Manage Tickets', path: '/admin/tickets', icon: '🎫', color: '#eab308' },
                { label: 'Post News', path: '/admin/news', icon: '📰', color: '#a855f7' },
              ].map(a => (
                <button key={a.path} className="sp-card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', cursor: 'pointer', border: 'none', background: 'var(--secondary)', textAlign: 'left' }} onClick={() => navigate(a.path)}>
                  <span style={{ fontSize: 20, width: 32, textAlign: 'center' }}>{a.icon}</span>
                  <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>{a.label}</span>
                  <span style={{ marginLeft: 'auto', color: a.color, fontSize: 18 }}>→</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

function MatchTeamsCell({ homeId, awayId }) {
  const { teams } = useLeague();
  const home = teams.find(t => t.id === homeId);
  const away = teams.find(t => t.id === awayId);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500 }}>
      <img src={home?.logo} alt={home?.name} style={{ width: 24, height: 24, borderRadius: '50%' }} />
      {home?.shortName || '?'}
      <span style={{ color: 'var(--text-muted)' }}>vs</span>
      <img src={away?.logo} alt={away?.name} style={{ width: 24, height: 24, borderRadius: '50%' }} />
      {away?.shortName || '?'}
    </div>
  );
}
