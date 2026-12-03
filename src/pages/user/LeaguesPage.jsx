import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import UserLayout from '../../layouts/UserLayout';
import { useLeague } from '../../context/LeagueContext';
import { StatusBadge } from '../../components/common/Badge';
import {
  FaSearch, FaTrophy, FaCalendarAlt, FaUsers, FaDollarSign,
  FaGlobe, FaChevronRight, FaFutbol, FaBasketballBall, FaFilter,
} from 'react-icons/fa';

const SPORTS = ['All', 'Football', 'Basketball', 'Cricket', 'Tennis', 'Baseball'];
const STATUSES = ['All', 'Ongoing', 'Upcoming', 'Completed'];

const STATUS_COLORS = {
  Ongoing: { bg: 'rgba(16,185,129,0.15)', color: '#10b981', border: 'rgba(16,185,129,0.4)' },
  Upcoming: { bg: 'rgba(14,165,233,0.15)', color: '#0ea5e9', border: 'rgba(14,165,233,0.4)' },
  Completed: { bg: 'rgba(100,116,139,0.15)', color: '#94a3b8', border: 'rgba(100,116,139,0.4)' },
};

const SPORT_ICONS = {
  Football: <FaFutbol />,
  Basketball: <FaBasketballBall />,
};

function StatusPill({ status }) {
  const c = STATUS_COLORS[status] || STATUS_COLORS.Completed;
  return (
    <span style={{
      background: c.bg, color: c.color, border: `1px solid ${c.border}`,
      padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
      textTransform: 'uppercase', letterSpacing: 0.5,
    }}>
      {status === 'Ongoing' && <span style={{ marginRight: 4 }}>●</span>}{status}
    </span>
  );
}

export default function LeaguesPage() {
  const { leagues } = useLeague();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [sportFilter, setSportFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = useMemo(() => {
    return leagues.filter(l => {
      const matchSearch = l.name?.toLowerCase().includes(search.toLowerCase()) ||
        l.description?.toLowerCase().includes(search.toLowerCase()) ||
        l.country?.toLowerCase().includes(search.toLowerCase());
      const matchSport = sportFilter === 'All' || l.sport === sportFilter;
      const matchStatus = statusFilter === 'All' || l.status === statusFilter;
      return matchSearch && matchSport && matchStatus;
    });
  }, [leagues, search, sportFilter, statusFilter]);

  const handleCardClick = (league) => {
    navigate(`/matches?league=${league.id}`);
  };

  return (
    <UserLayout>
      {/* Page Header */}
      <div style={{
        background: 'linear-gradient(135deg, var(--secondary) 0%, #0a0e1a 100%)',
        borderBottom: '1px solid var(--card-border)',
        padding: '48px 24px 40px',
      }}>
        <div style={{ maxWidth: 1400, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: 'var(--gradient-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontSize: 20,
            }}>
              <FaTrophy />
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--accent-blue)', marginBottom: 2 }}>
                Competitions
              </div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 700, margin: 0 }}>
                Leagues
              </h1>
            </div>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 15, margin: '8px 0 0', maxWidth: 500 }}>
            Explore all active sports leagues, track seasons, and follow your favorite competitions.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div style={{ background: 'var(--secondary)', borderBottom: '1px solid var(--card-border)', padding: '20px 24px' }}>
        <div style={{ maxWidth: 1400, margin: '0 auto' }}>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
            {/* Search */}
            <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 360 }}>
              <FaSearch style={{
                position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                color: 'var(--text-muted)', fontSize: 14,
              }} />
              <input
                type="text"
                placeholder="Search leagues..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  width: '100%', background: 'var(--card-bg)', border: '1px solid var(--card-border)',
                  borderRadius: 10, padding: '10px 14px 10px 40px', color: 'var(--text-primary)',
                  fontSize: 14, outline: 'none', transition: 'border-color 0.2s',
                }}
                onFocus={e => e.target.style.borderColor = 'var(--accent-blue)'}
                onBlur={e => e.target.style.borderColor = 'var(--card-border)'}
              />
            </div>

            {/* Sport filters */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <FaFilter style={{ color: 'var(--text-muted)', fontSize: 12 }} />
              {SPORTS.map(s => (
                <button
                  key={s}
                  onClick={() => setSportFilter(s)}
                  style={{
                    padding: '7px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                    border: sportFilter === s ? '1px solid var(--accent-blue)' : '1px solid var(--card-border)',
                    background: sportFilter === s ? 'rgba(14,165,233,0.15)' : 'var(--card-bg)',
                    color: sportFilter === s ? 'var(--accent-blue)' : 'var(--text-secondary)',
                    transition: 'all 0.2s',
                  }}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Status filters */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {STATUSES.map(s => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  style={{
                    padding: '7px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                    border: statusFilter === s ? `1px solid ${(STATUS_COLORS[s] || { border: 'var(--accent-blue)' }).border}` : '1px solid var(--card-border)',
                    background: statusFilter === s ? (STATUS_COLORS[s] || { bg: 'rgba(14,165,233,0.15)' }).bg : 'var(--card-bg)',
                    color: statusFilter === s ? (STATUS_COLORS[s] || { color: 'var(--accent-blue)' }).color : 'var(--text-secondary)',
                    transition: 'all 0.2s',
                  }}
                >
                  {s}
                </button>
              ))}
            </div>

            <span style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--text-muted)' }}>
              {filtered.length} league{filtered.length !== 1 ? 's' : ''} found
            </span>
          </div>
        </div>
      </div>

      {/* League Grid */}
      <div className="user-page">
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 24px' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>🏆</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 8 }}>No Leagues Found</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
              Try adjusting your search or filters to find what you're looking for.
            </p>
            <button
              onClick={() => { setSearch(''); setSportFilter('All'); setStatusFilter('All'); }}
              className="btn-sport btn-sport-outline"
              style={{ marginTop: 20 }}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="row g-4">
            {filtered.map(league => (
              <div key={league.id} className="col-12 col-md-6 col-xl-4">
                <LeagueCard league={league} onClick={() => handleCardClick(league)} />
              </div>
            ))}
          </div>
        )}
      </div>
    </UserLayout>
  );
}

function LeagueCard({ league, onClick }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      style={{
        background: 'var(--card-bg)', border: '1px solid var(--card-border)',
        borderRadius: 16, overflow: 'hidden', transition: 'all 0.25s',
        cursor: 'pointer',
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(14,165,233,0.4)'; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(14,165,233,0.12)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--card-border)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
    >
      {/* Card Top Strip */}
      <div style={{
        height: 4,
        background: league.status === 'Ongoing'
          ? 'linear-gradient(90deg, #10b981, #34d399)'
          : league.status === 'Upcoming'
          ? 'linear-gradient(90deg, #0ea5e9, #38bdf8)'
          : 'linear-gradient(90deg, #64748b, #94a3b8)',
      }} />

      <div style={{ padding: 24 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 16 }}>
          <img
            src={league.logo || `https://api.dicebear.com/7.x/identicon/svg?seed=${league.id}`}
            alt={league.name}
            style={{
              width: 60, height: 60, borderRadius: 12,
              border: '2px solid var(--card-border)', objectFit: 'cover', flexShrink: 0,
              background: 'var(--secondary)',
            }}
            onError={e => { e.target.src = `https://api.dicebear.com/7.x/identicon/svg?seed=${league.name}`; }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{
              fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700,
              marginBottom: 4, lineHeight: 1.3,
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {league.name}
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{
                background: 'rgba(14,165,233,0.1)', border: '1px solid rgba(14,165,233,0.2)',
                color: 'var(--accent-blue)', padding: '2px 8px', borderRadius: 6,
                fontSize: 11, fontWeight: 600,
              }}>
                {SPORT_ICONS[league.sport] && <span style={{ marginRight: 4 }}>{SPORT_ICONS[league.sport]}</span>}
                {league.sport}
              </span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{league.season}</span>
            </div>
          </div>
          <StatusPill status={league.status} />
        </div>

        {/* Description */}
        <p style={{
          fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 16,
          display: '-webkit-box', WebkitLineClamp: expanded ? 'unset' : 2,
          WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {league.description}
        </p>

        {/* Stats Row */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 12, marginBottom: 16, padding: '14px 0',
          borderTop: '1px solid var(--card-border)', borderBottom: '1px solid var(--card-border)',
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Teams</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: 'var(--accent-blue)' }}>
              {league.totalTeams || 0}
            </div>
          </div>
          <div style={{ textAlign: 'center', borderLeft: '1px solid var(--card-border)', borderRight: '1px solid var(--card-border)' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Matches</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: 'var(--accent-orange)' }}>
              {league.totalMatches || 0}
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Prize</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, color: '#fbbf24' }}>
              {league.prize || '—'}
            </div>
          </div>
        </div>

        {/* Meta */}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-muted)' }}>
            <FaCalendarAlt />
            <span>{league.startDate} – {league.endDate}</span>
          </div>
          {league.country && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-muted)' }}>
              <FaGlobe />
              <span>{league.country}</span>
            </div>
          )}
        </div>

        {/* Expanded detail */}
        {expanded && (
          <div style={{
            background: 'rgba(14,165,233,0.05)', border: '1px solid rgba(14,165,233,0.15)',
            borderRadius: 10, padding: 14, marginBottom: 16, fontSize: 13, color: 'var(--text-secondary)',
          }}>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <div><span style={{ color: 'var(--text-muted)' }}>Sport:</span> <strong>{league.sport}</strong></div>
              <div><span style={{ color: 'var(--text-muted)' }}>Season:</span> <strong>{league.season}</strong></div>
              <div><span style={{ color: 'var(--text-muted)' }}>Country:</span> <strong>{league.country || 'International'}</strong></div>
              <div><span style={{ color: 'var(--text-muted)' }}>Prize:</span> <strong style={{ color: '#fbbf24' }}>{league.prize || 'TBA'}</strong></div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={onClick}
            className="btn-sport btn-sport-primary"
            style={{ flex: 1, fontSize: 13, padding: '9px 16px' }}
          >
            View Matches <FaChevronRight style={{ fontSize: 10 }} />
          </button>
          <button
            onClick={() => setExpanded(e => !e)}
            style={{
              padding: '9px 14px', borderRadius: 10, border: '1px solid var(--card-border)',
              background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer',
              fontSize: 12, transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.target.style.borderColor = 'var(--accent-blue)'; e.target.style.color = 'var(--accent-blue)'; }}
            onMouseLeave={e => { e.target.style.borderColor = 'var(--card-border)'; e.target.style.color = 'var(--text-secondary)'; }}
          >
            {expanded ? 'Less' : 'More'}
          </button>
        </div>
      </div>
    </div>
  );
}
