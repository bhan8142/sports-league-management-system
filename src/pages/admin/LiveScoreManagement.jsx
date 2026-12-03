import { useState, useEffect } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import { useLeague } from '../../context/LeagueContext';
import { useMatch } from '../../context/MatchContext';
import { useNotification } from '../../context/NotificationContext';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/common/Badge';
import { FaBroadcastTower, FaPlus, FaCircle } from 'react-icons/fa';

export default function LiveScoreManagement() {
  const { teams } = useLeague();
  const { matches, updateMatch, addMatchEvent, addCommentary } = useMatch();
  const { sendNotification } = useNotification();
  const toast = useToast();

  const liveAndOngoing = matches.filter(m => m.status === 'Live' || m.status === 'Upcoming');
  const [selectedId, setSelectedId] = useState('');
  const [scores, setScores] = useState({ home: 0, away: 0 });
  const [timer, setTimer] = useState(0);
  const [status, setStatus] = useState('Live');
  const [eventForm, setEventForm] = useState({ type: 'goal', team: 'home', player: '', minute: '' });
  const [commentary, setCommentary] = useState('');

  const selected = matches.find(m => m.id === selectedId);
  const homeTeam = selected ? teams.find(t => t.id === selected.homeTeamId) : null;
  const awayTeam = selected ? teams.find(t => t.id === selected.awayTeamId) : null;

  useEffect(() => {
    if (selected) {
      setScores({ home: selected.homeScore ?? 0, away: selected.awayScore ?? 0 });
      setTimer(selected.timer ?? 0);
      setStatus(selected.status);
    }
  }, [selectedId]);

  const handleUpdateScore = () => {
    if (!selectedId) { toast.error('Select a match first!'); return; }
    updateMatch(selectedId, {
      homeScore: scores.home,
      awayScore: scores.away,
      timer,
      status,
    });
    // Send notification
    sendNotification({
      type: 'live_score',
      title: 'Live Score Update',
      message: `${homeTeam?.name} ${scores.home} - ${scores.away} ${awayTeam?.name} (${timer}')`,
      targetRole: 'all',
    });
    toast.success('Score updated & notification sent!');
  };

  const handleAddEvent = () => {
    if (!selectedId || !eventForm.player || !eventForm.minute) { toast.error('Fill event details!'); return; }
    const event = { ...eventForm, minute: Number(eventForm.minute) };
    addMatchEvent(selectedId, event);
    // Also update score if goal
    if (event.type === 'goal') {
      const newScores = { ...scores };
      if (event.team === 'home') newScores.home++;
      else newScores.away++;
      setScores(newScores);
      updateMatch(selectedId, { homeScore: newScores.home, awayScore: newScores.away, timer, status });
      sendNotification({
        type: 'live_score',
        title: '⚽ GOAL!',
        message: `GOAL! ${event.player} scores in the ${event.minute}' — ${homeTeam?.name} ${newScores.home} - ${newScores.away} ${awayTeam?.name}`,
        targetRole: 'all',
      });
    }
    setEventForm({ type: 'goal', team: 'home', player: '', minute: '' });
    toast.success('Match event added!');
  };

  const handleAddCommentary = () => {
    if (!selectedId || !commentary.trim()) { toast.error('Enter commentary text!'); return; }
    addCommentary(selectedId, commentary);
    setCommentary('');
    toast.success('Commentary added!');
  };

  const handleCompleteMatch = () => {
    if (!selectedId) return;
    updateMatch(selectedId, { status: 'Completed', homeScore: scores.home, awayScore: scores.away, timer: 90 });
    sendNotification({
      type: 'match_result',
      title: 'Full Time!',
      message: `Full Time! ${homeTeam?.name} ${scores.home} - ${scores.away} ${awayTeam?.name}`,
      targetRole: 'all',
    });
    setStatus('Completed');
    toast.success('Match marked as completed!');
  };

  const eventIcons = { goal: '⚽', yellow: '🟨', red: '🟥', sub: '🔄', injury: '🩺' };

  return (
    <AdminLayout title="Live Score Management">
      <div className="page-header">
        <div>
          <h2 className="section-title">Live Score Management</h2>
          <p className="section-subtitle">Control live scores and match events in real time</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, padding: '8px 14px' }}>
          <FaCircle style={{ color: '#ef4444', fontSize: 10, animation: 'pulse 1.5s infinite' }} />
          <span style={{ color: '#ef4444', fontWeight: 600, fontSize: 13 }}>Live Control Panel</span>
        </div>
      </div>

      <div className="row g-4">
        {/* Match Selector */}
        <div className="col-lg-5">
          <div className="sp-card" style={{ padding: 24 }}>
            <h6 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Select Match</h6>
            <div className="sp-form-group">
              <label className="sp-label">Active / Upcoming Matches</label>
              <select className="sp-input" value={selectedId} onChange={e => setSelectedId(e.target.value)}>
                <option value="">Select a match...</option>
                {liveAndOngoing.map(m => {
                  const ht = teams.find(t => t.id === m.homeTeamId);
                  const at = teams.find(t => t.id === m.awayTeamId);
                  return <option key={m.id} value={m.id}>{ht?.name} vs {at?.name} — {m.status}</option>;
                })}
              </select>
            </div>

            {selected && (
              <div style={{ marginTop: 20 }}>
                {/* Match Preview */}
                <div style={{ background: 'var(--secondary)', borderRadius: 12, padding: 20, textAlign: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                    <StatusBadge status={selected.status} />
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: 14, color: 'var(--text-muted)' }}>{timer}'</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                    <div style={{ textAlign: 'center' }}>
                      <img src={homeTeam?.logo} alt="" style={{ width: 48, height: 48, borderRadius: '50%', marginBottom: 8 }} />
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{homeTeam?.name}</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 700 }}>{scores.home} - {scores.away}</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <img src={awayTeam?.logo} alt="" style={{ width: 48, height: 48, borderRadius: '50%', marginBottom: 8 }} />
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{awayTeam?.name}</div>
                    </div>
                  </div>
                </div>

                {/* Score Controls */}
                <div style={{ marginTop: 20 }}>
                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="sp-label">{homeTeam?.name} Score</label>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn-sport btn-sport-outline" style={{ padding: '8px 12px' }} onClick={() => setScores(s => ({ ...s, home: Math.max(0, s.home - 1) }))}>−</button>
                        <input className="sp-input" type="number" min="0" value={scores.home} onChange={e => setScores(s => ({ ...s, home: +e.target.value }))} style={{ textAlign: 'center', fontWeight: 700, fontSize: 18 }} />
                        <button className="btn-sport btn-sport-primary" style={{ padding: '8px 12px' }} onClick={() => setScores(s => ({ ...s, home: s.home + 1 }))}>+</button>
                      </div>
                    </div>
                    <div className="col-6">
                      <label className="sp-label">{awayTeam?.name} Score</label>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn-sport btn-sport-outline" style={{ padding: '8px 12px' }} onClick={() => setScores(s => ({ ...s, away: Math.max(0, s.away - 1) }))}>−</button>
                        <input className="sp-input" type="number" min="0" value={scores.away} onChange={e => setScores(s => ({ ...s, away: +e.target.value }))} style={{ textAlign: 'center', fontWeight: 700, fontSize: 18 }} />
                        <button className="btn-sport btn-sport-primary" style={{ padding: '8px 12px' }} onClick={() => setScores(s => ({ ...s, away: s.away + 1 }))}>+</button>
                      </div>
                    </div>
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="sp-label">Match Timer (minutes)</label>
                      <input className="sp-input" type="number" min="0" max="120" value={timer} onChange={e => setTimer(+e.target.value)} />
                    </div>
                    <div className="col-6">
                      <label className="sp-label">Match Status</label>
                      <select className="sp-input" value={status} onChange={e => setStatus(e.target.value)}>
                        <option value="Upcoming">Upcoming</option>
                        <option value="Live">Live</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn-sport btn-sport-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleUpdateScore}>
                      <FaBroadcastTower /> Update Score
                    </button>
                    <button className="btn-sport btn-sport-success" onClick={handleCompleteMatch}>
                      Full Time
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Events & Commentary */}
        <div className="col-lg-7">
          <div className="sp-card" style={{ padding: 24, marginBottom: 16 }}>
            <h6 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Add Match Event</h6>
            <div className="row g-2 mb-3">
              <div className="col-sm-3">
                <label className="sp-label">Event Type</label>
                <select className="sp-input" value={eventForm.type} onChange={e => setEventForm(f => ({ ...f, type: e.target.value }))}>
                  <option value="goal">⚽ Goal</option>
                  <option value="yellow">🟨 Yellow Card</option>
                  <option value="red">🟥 Red Card</option>
                  <option value="sub">🔄 Substitution</option>
                  <option value="injury">🩺 Injury</option>
                </select>
              </div>
              <div className="col-sm-3">
                <label className="sp-label">Team</label>
                <select className="sp-input" value={eventForm.team} onChange={e => setEventForm(f => ({ ...f, team: e.target.value }))}>
                  <option value="home">Home</option>
                  <option value="away">Away</option>
                </select>
              </div>
              <div className="col-sm-4">
                <label className="sp-label">Player Name</label>
                <input className="sp-input" value={eventForm.player} onChange={e => setEventForm(f => ({ ...f, player: e.target.value }))} placeholder="Player name" />
              </div>
              <div className="col-sm-2">
                <label className="sp-label">Minute</label>
                <input className="sp-input" type="number" value={eventForm.minute} onChange={e => setEventForm(f => ({ ...f, minute: e.target.value }))} placeholder="'" />
              </div>
            </div>
            <button className="btn-sport btn-sport-orange" onClick={handleAddEvent}><FaPlus /> Add Event</button>
          </div>

          <div className="sp-card" style={{ padding: 24, marginBottom: 16 }}>
            <h6 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Match Commentary</h6>
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="sp-input" value={commentary} onChange={e => setCommentary(e.target.value)} placeholder="Add match commentary..." onKeyDown={e => e.key === 'Enter' && handleAddCommentary()} />
              <button className="btn-sport btn-sport-primary" onClick={handleAddCommentary}><FaPlus /></button>
            </div>
          </div>

          {/* Match Timeline */}
          {selected && selected.events?.length > 0 && (
            <div className="sp-card" style={{ padding: 24 }}>
              <h6 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Match Timeline</h6>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[...selected.events].reverse().map((ev, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: 'var(--secondary)', borderRadius: 8 }}>
                    <span style={{ fontSize: 20 }}>{eventIcons[ev.type] || '📌'}</span>
                    <div style={{ flex: 1 }}>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{ev.player}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: 12 }}> — {ev.type} ({ev.team === 'home' ? homeTeam?.shortName : awayTeam?.shortName})</span>
                    </div>
                    <span style={{ color: 'var(--accent-blue)', fontFamily: 'var(--font-display)', fontWeight: 700 }}>{ev.minute}'</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selected && selected.commentary?.length > 0 && (
            <div className="sp-card" style={{ padding: 24, marginTop: 16 }}>
              <h6 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Commentary Log</h6>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {selected.commentary.map((c, i) => (
                  <div key={i} style={{ padding: '10px 14px', background: 'var(--secondary)', borderRadius: 8, fontSize: 13, color: 'var(--text-secondary)', borderLeft: '3px solid var(--accent-blue)' }}>
                    {c}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
