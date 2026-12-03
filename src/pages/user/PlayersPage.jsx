import React, { useState, useMemo, useCallback } from 'react';
import UserLayout from '../../layouts/UserLayout';
import { useLeague } from '../../context/LeagueContext';
import {
  FaSearch,
  FaFilter,
  FaSortAmountDown,
  FaFutbol,
  FaShieldAlt,
  FaRunning,
  FaHandPaper,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaChevronDown,
  FaStar,
  FaFlag,
} from 'react-icons/fa';

const POSITIONS = ['All', 'Forward', 'Midfielder', 'Defender', 'Goalkeeper'];
const SORT_OPTIONS = [
  { value: 'goals', label: 'Goals' },
  { value: 'assists', label: 'Assists' },
  { value: 'matchesPlayed', label: 'Matches Played' },
];

const POSITION_ICONS = {
  Forward: FaRunning,
  Midfielder: FaFutbol,
  Defender: FaShieldAlt,
  Goalkeeper: FaHandPaper,
};

const POSITION_COLORS = {
  Forward: '#f97316',
  Midfielder: '#0ea5e9',
  Defender: '#16a34a',
  Goalkeeper: '#8b5cf6',
};

const PAGE_SIZE = 12;

function StatBadge({ value, color = '#0ea5e9', label }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ color, fontWeight: 800, fontSize: 20, lineHeight: 1 }}>{value ?? 0}</div>
      <div style={{ color: '#64748b', fontSize: 10, marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {label}
      </div>
    </div>
  );
}

function CardBadge({ value, icon: Icon, color }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        background: `${color}1a`,
        color,
        borderRadius: 6,
        padding: '2px 8px',
        fontSize: 12,
        fontWeight: 600,
      }}
    >
      {Icon && <Icon style={{ fontSize: 10 }} />}
      {value}
    </div>
  );
}

function PlayerModal({ player, teamName, onClose }) {
  if (!player) return null;
  const PosIcon = POSITION_ICONS[player.position] || FaFutbol;
  const posColor = POSITION_COLORS[player.position] || '#0ea5e9';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.75)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#1e293b',
          border: '1px solid #334155',
          borderRadius: 20,
          maxWidth: 540,
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header / Profile */}
        <div
          style={{
            background: 'linear-gradient(135deg, #0f172a, #1e293b)',
            borderRadius: '20px 20px 0 0',
            padding: '32px 32px 24px',
            position: 'relative',
            borderBottom: '1px solid #334155',
          }}
        >
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: 16,
              right: 16,
              background: 'rgba(255,255,255,0.08)',
              border: 'none',
              borderRadius: 8,
              color: '#94a3b8',
              width: 32,
              height: 32,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <FaTimes />
          </button>

          <div className="d-flex gap-4 align-items-center">
            <img
              src={
                player.avatar ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(player.name)}`
              }
              alt={player.name}
              style={{
                width: 90,
                height: 90,
                borderRadius: 16,
                border: `3px solid ${posColor}`,
                objectFit: 'cover',
                background: '#0f172a',
                flexShrink: 0,
              }}
              onError={e => {
                e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${player.id}`;
              }}
            />
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  background: `${posColor}22`,
                  color: posColor,
                  borderRadius: 20,
                  padding: '3px 10px',
                  fontSize: 12,
                  fontWeight: 600,
                  marginBottom: 8,
                }}
              >
                <PosIcon style={{ fontSize: 10 }} />
                {player.position}
              </div>
              <h2 style={{ color: '#f1f5f9', fontWeight: 800, margin: '0 0 4px', fontSize: 24 }}>
                {player.name}
              </h2>
              <div className="d-flex gap-2 align-items-center flex-wrap">
                <span style={{ color: '#94a3b8', fontSize: 14 }}>{teamName}</span>
                {player.jerseyNumber && (
                  <span
                    style={{
                      background: '#0ea5e9',
                      color: '#fff',
                      borderRadius: 6,
                      padding: '1px 8px',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    #{player.jerseyNumber}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div style={{ padding: '24px 32px' }}>
          <h4 style={{ color: '#94a3b8', fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 16 }}>
            Season Statistics
          </h4>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 1,
              background: '#334155',
              borderRadius: 12,
              overflow: 'hidden',
            }}
          >
            {[
              { label: 'Goals', value: player.goals, color: '#f97316' },
              { label: 'Assists', value: player.assists, color: '#0ea5e9' },
              { label: 'Matches', value: player.matchesPlayed, color: '#16a34a' },
              { label: 'Yellow Cards', value: player.yellowCards, color: '#eab308' },
              { label: 'Red Cards', value: player.redCards, color: '#dc2626' },
              { label: 'Rating', value: player.rating || '—', color: '#8b5cf6' },
            ].map(stat => (
              <div
                key={stat.label}
                style={{
                  background: '#1e293b',
                  padding: '18px 12px',
                  textAlign: 'center',
                }}
              >
                <StatBadge value={stat.value} color={stat.color} label={stat.label} />
              </div>
            ))}
          </div>

          {/* Profile Details */}
          <h4 style={{ color: '#94a3b8', fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12, marginTop: 24 }}>
            Profile
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px' }}>
            {[
              { label: 'Age', value: player.age || '—' },
              { label: 'Nationality', value: player.nationality || '—' },
              { label: 'Jersey Number', value: player.jerseyNumber ? `#${player.jerseyNumber}` : '—' },
              { label: 'Position', value: player.position || '—' },
            ].map(item => (
              <div key={item.label}>
                <span style={{ color: '#64748b', fontSize: 12 }}>{item.label}</span>
                <div style={{ color: '#f1f5f9', fontSize: 14, fontWeight: 500 }}>{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PlayersPage() {
  const { players, teams } = useLeague();
  const [search, setSearch] = useState('');
  const [teamFilter, setTeamFilter] = useState('');
  const [positionFilter, setPositionFilter] = useState('All');
  const [sortBy, setSortBy] = useState('goals');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  const teamsMap = useMemo(() => {
    const m = {};
    (teams || []).forEach(t => { m[t.id] = t; });
    return m;
  }, [teams]);

  const filtered = useMemo(() => {
    let list = [...(players || [])];

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(p => p.name?.toLowerCase().includes(q));
    }
    if (teamFilter) {
      list = list.filter(p => p.teamId === teamFilter);
    }
    if (positionFilter !== 'All') {
      list = list.filter(p => p.position === positionFilter);
    }
    list.sort((a, b) => (b[sortBy] ?? 0) - (a[sortBy] ?? 0));
    return list;
  }, [players, search, teamFilter, positionFilter, sortBy]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const resetFilters = useCallback(() => {
    setSearch('');
    setTeamFilter('');
    setPositionFilter('All');
    setSortBy('goals');
    setCurrentPage(1);
  }, []);

  const handleFilterChange = fn => val => {
    fn(val);
    setCurrentPage(1);
  };

  const selectedTeamName = selectedPlayer ? teamsMap[selectedPlayer.teamId]?.name || 'Unknown Team' : '';

  return (
    <UserLayout>
      <div style={{ background: '#0f172a', minHeight: '100vh', paddingBottom: 60 }}>
        {/* Header */}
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
                  background: 'linear-gradient(135deg, #f97316, #ea580c)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <FaStar style={{ color: '#fff', fontSize: 22 }} />
              </div>
              <div>
                <h1 style={{ color: '#f1f5f9', fontWeight: 800, fontSize: 32, margin: 0 }}>
                  Player Statistics
                </h1>
                <p style={{ color: '#94a3b8', margin: 0, fontSize: 15 }}>
                  {filtered.length} player{filtered.length !== 1 ? 's' : ''} found
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="container" style={{ marginTop: 32 }}>
          {/* Filters */}
          <div
            style={{
              background: '#1e293b',
              border: '1px solid #334155',
              borderRadius: 14,
              padding: '20px 24px',
              marginBottom: 28,
            }}
          >
            <div className="row g-3 align-items-end">
              {/* Search */}
              <div className="col-md-4">
                <label style={{ color: '#94a3b8', fontSize: 12, marginBottom: 6, display: 'block', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Search Player
                </label>
                <div style={{ position: 'relative' }}>
                  <FaSearch
                    style={{
                      position: 'absolute',
                      left: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#475569',
                      fontSize: 13,
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Search by name..."
                    value={search}
                    onChange={e => handleFilterChange(setSearch)(e.target.value)}
                    style={{
                      width: '100%',
                      background: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: 10,
                      padding: '10px 12px 10px 36px',
                      color: '#f1f5f9',
                      fontSize: 14,
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              {/* Team Filter */}
              <div className="col-md-3">
                <label style={{ color: '#94a3b8', fontSize: 12, marginBottom: 6, display: 'block', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Team
                </label>
                <div style={{ position: 'relative' }}>
                  <select
                    value={teamFilter}
                    onChange={e => handleFilterChange(setTeamFilter)(e.target.value)}
                    style={{
                      width: '100%',
                      background: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: 10,
                      padding: '10px 36px 10px 12px',
                      color: '#f1f5f9',
                      fontSize: 14,
                      appearance: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    <option value="">All Teams</option>
                    {(teams || []).map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                  <FaChevronDown style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: '#475569', fontSize: 11, pointerEvents: 'none' }} />
                </div>
              </div>

              {/* Position Filter */}
              <div className="col-md-3">
                <label style={{ color: '#94a3b8', fontSize: 12, marginBottom: 6, display: 'block', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Position
                </label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {POSITIONS.map(pos => (
                    <button
                      key={pos}
                      onClick={() => handleFilterChange(setPositionFilter)(pos)}
                      style={{
                        background: positionFilter === pos ? '#0ea5e9' : '#0f172a',
                        border: `1px solid ${positionFilter === pos ? '#0ea5e9' : '#334155'}`,
                        color: positionFilter === pos ? '#fff' : '#94a3b8',
                        borderRadius: 20,
                        padding: '5px 12px',
                        fontSize: 12,
                        fontWeight: positionFilter === pos ? 600 : 400,
                        cursor: 'pointer',
                        transition: 'all 0.15s',
                      }}
                    >
                      {pos}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort */}
              <div className="col-md-2">
                <label style={{ color: '#94a3b8', fontSize: 12, marginBottom: 6, display: 'block', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Sort By
                </label>
                <div style={{ position: 'relative' }}>
                  <FaSortAmountDown style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#475569', fontSize: 12, pointerEvents: 'none' }} />
                  <select
                    value={sortBy}
                    onChange={e => handleFilterChange(setSortBy)(e.target.value)}
                    style={{
                      width: '100%',
                      background: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: 10,
                      padding: '10px 12px 10px 30px',
                      color: '#f1f5f9',
                      fontSize: 14,
                      appearance: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {SORT_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {(search || teamFilter || positionFilter !== 'All') && (
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #334155' }}>
                <button
                  onClick={resetFilters}
                  style={{
                    background: 'transparent',
                    border: '1px solid #475569',
                    color: '#94a3b8',
                    borderRadius: 8,
                    padding: '5px 14px',
                    fontSize: 13,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <FaTimes style={{ fontSize: 10 }} /> Clear Filters
                </button>
              </div>
            )}
          </div>

          {/* Players Grid */}
          {paginated.length === 0 ? (
            <div
              style={{
                background: '#1e293b',
                borderRadius: 16,
                padding: 60,
                textAlign: 'center',
                color: '#64748b',
              }}
            >
              <FaFilter style={{ fontSize: 40, marginBottom: 16, opacity: 0.3 }} />
              <p style={{ fontSize: 18, margin: 0 }}>No players found</p>
              <p style={{ fontSize: 14, marginTop: 8 }}>Try adjusting your filters.</p>
            </div>
          ) : (
            <div className="row g-3">
              {paginated.map(player => {
                const teamName = teamsMap[player.teamId]?.name || 'Unknown Team';
                const posColor = POSITION_COLORS[player.position] || '#0ea5e9';
                const PosIcon = POSITION_ICONS[player.position] || FaFutbol;

                return (
                  <div key={player.id} className="col-xl-3 col-lg-4 col-md-6">
                    <div
                      onClick={() => setSelectedPlayer(player)}
                      style={{
                        background: '#1e293b',
                        border: '1px solid #334155',
                        borderRadius: 16,
                        overflow: 'hidden',
                        cursor: 'pointer',
                        transition: 'transform 0.15s, border-color 0.15s, box-shadow 0.15s',
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.transform = 'translateY(-3px)';
                        e.currentTarget.style.borderColor = posColor;
                        e.currentTarget.style.boxShadow = `0 8px 24px ${posColor}22`;
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.borderColor = '#334155';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      {/* Top bar accent */}
                      <div style={{ height: 3, background: posColor }} />

                      <div style={{ padding: '20px 20px 16px' }}>
                        <div className="d-flex gap-3 align-items-center mb-3">
                          <img
                            src={
                              player.avatar ||
                              `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(player.name)}`
                            }
                            alt={player.name}
                            style={{
                              width: 56,
                              height: 56,
                              borderRadius: 12,
                              objectFit: 'cover',
                              background: '#0f172a',
                              border: `2px solid ${posColor}44`,
                              flexShrink: 0,
                            }}
                            onError={e => {
                              e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${player.id}`;
                            }}
                          />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 15, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {player.name}
                            </div>
                            <div style={{ color: '#64748b', fontSize: 12, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {teamName}
                            </div>
                            <div className="d-flex gap-1 mt-1 flex-wrap">
                              <span
                                style={{
                                  background: `${posColor}22`,
                                  color: posColor,
                                  borderRadius: 20,
                                  padding: '1px 8px',
                                  fontSize: 10,
                                  fontWeight: 600,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 3,
                                }}
                              >
                                <PosIcon style={{ fontSize: 8 }} />
                                {player.position}
                              </span>
                              {player.jerseyNumber && (
                                <span style={{ background: '#1e3a5f', color: '#7dd3fc', borderRadius: 20, padding: '1px 7px', fontSize: 10, fontWeight: 600 }}>
                                  #{player.jerseyNumber}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Stats Row */}
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(3, 1fr)',
                            gap: 1,
                            background: '#334155',
                            borderRadius: 10,
                            overflow: 'hidden',
                          }}
                        >
                          {[
                            { label: 'Goals', value: player.goals ?? 0, color: '#f97316' },
                            { label: 'Assists', value: player.assists ?? 0, color: '#0ea5e9' },
                            { label: 'MP', value: player.matchesPlayed ?? 0, color: '#16a34a' },
                          ].map(stat => (
                            <div key={stat.label} style={{ background: '#0f172a', padding: '10px 4px' }}>
                              <StatBadge value={stat.value} color={stat.color} label={stat.label} />
                            </div>
                          ))}
                        </div>

                        {/* Cards Row */}
                        <div className="d-flex gap-2 mt-2 justify-content-between align-items-center">
                          <div className="d-flex gap-1">
                            {(player.yellowCards ?? 0) > 0 && (
                              <CardBadge value={player.yellowCards} color="#eab308" />
                            )}
                            {(player.redCards ?? 0) > 0 && (
                              <CardBadge value={player.redCards} color="#dc2626" />
                            )}
                            {!player.yellowCards && !player.redCards && (
                              <span style={{ color: '#475569', fontSize: 11 }}>No cards</span>
                            )}
                          </div>
                          {player.nationality && (
                            <div className="d-flex align-items-center gap-1">
                              <FaFlag style={{ color: '#475569', fontSize: 10 }} />
                              <span style={{ color: '#64748b', fontSize: 11 }}>{player.nationality}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="d-flex justify-content-center align-items-center gap-2 mt-5">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                style={{
                  background: '#1e293b',
                  border: '1px solid #334155',
                  color: currentPage === 1 ? '#475569' : '#94a3b8',
                  borderRadius: 8,
                  width: 36,
                  height: 36,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                }}
              >
                <FaChevronLeft style={{ fontSize: 12 }} />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                .reduce((acc, p, idx, arr) => {
                  if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
                  acc.push(p);
                  return acc;
                }, [])
                .map((item, idx) =>
                  item === '...' ? (
                    <span key={`ellipsis-${idx}`} style={{ color: '#475569', padding: '0 4px' }}>…</span>
                  ) : (
                    <button
                      key={item}
                      onClick={() => setCurrentPage(item)}
                      style={{
                        background: currentPage === item ? '#0ea5e9' : '#1e293b',
                        border: `1px solid ${currentPage === item ? '#0ea5e9' : '#334155'}`,
                        color: currentPage === item ? '#fff' : '#94a3b8',
                        borderRadius: 8,
                        width: 36,
                        height: 36,
                        fontWeight: currentPage === item ? 700 : 400,
                        cursor: 'pointer',
                        fontSize: 14,
                      }}
                    >
                      {item}
                    </button>
                  )
                )}

              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                style={{
                  background: '#1e293b',
                  border: '1px solid #334155',
                  color: currentPage === totalPages ? '#475569' : '#94a3b8',
                  borderRadius: 8,
                  width: 36,
                  height: 36,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                }}
              >
                <FaChevronRight style={{ fontSize: 12 }} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Player Detail Modal */}
      {selectedPlayer && (
        <PlayerModal
          player={selectedPlayer}
          teamName={selectedTeamName}
          onClose={() => setSelectedPlayer(null)}
        />
      )}
    </UserLayout>
  );
}
