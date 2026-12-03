import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaTicketAlt, FaMapMarkerAlt, FaCalendarAlt, FaDownload,
  FaPrint, FaCheckCircle, FaClock, FaTimesCircle, FaInbox,
  FaHashtag, FaShieldAlt, FaStar, FaCrown
} from 'react-icons/fa';
import UserLayout from '../../layouts/UserLayout';
import { useAuth } from '../../context/AuthContext';
import { useTicket } from '../../context/TicketContext';
import { useMatch } from '../../context/MatchContext';
import { useLeague } from '../../context/LeagueContext';
import { useToast } from '../../context/ToastContext';

const STATUS_CONFIG = {
  Pending:   { color: '#f59e0b', bg: '#f59e0b22', icon: <FaClock />,        label: 'Pending' },
  Approved:  { color: '#22c55e', bg: '#22c55e22', icon: <FaCheckCircle />,  label: 'Approved' },
  Cancelled: { color: '#ef4444', bg: '#ef444422', icon: <FaTimesCircle />,  label: 'Cancelled' },
};

const CATEGORY_CONFIG = {
  General: { color: '#0ea5e9', icon: <FaShieldAlt /> },
  Premium: { color: '#f97316', icon: <FaStar /> },
  VIP:     { color: '#a855f7', icon: <FaCrown /> },
};

const FILTERS = ['All', 'Pending', 'Approved', 'Cancelled'];

function formatDate(dateStr) {
  if (!dateStr) return 'TBD';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

function TicketCard({ ticket, matches, teams, onPrint }) {
  const match = matches?.find(m => String(m.id) === String(ticket.matchId));
  const homeTeam = teams?.find(t => String(t.id) === String(match?.homeTeamId));
  const awayTeam = teams?.find(t => String(t.id) === String(match?.awayTeamId));

  const matchName = ticket.matchName || (homeTeam && awayTeam
    ? `${homeTeam.name} vs ${awayTeam.name}`
    : 'Match');

  const status = STATUS_CONFIG[ticket.status] || STATUS_CONFIG.Pending;
  const category = CATEGORY_CONFIG[ticket.category] || CATEGORY_CONFIG.General;

  return (
    <div
      className="card mb-3"
      style={{
        background: '#1e293b',
        border: '1px solid #334155',
        borderRadius: 12,
        overflow: 'hidden',
        borderLeft: `4px solid ${category.color}`,
      }}
    >
      <div className="card-body p-3">
        <div className="d-flex align-items-start justify-content-between flex-wrap gap-2">
          {/* Left: match info */}
          <div style={{ flex: 1, minWidth: 220 }}>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span style={{ color: category.color, fontSize: 14 }}>{category.icon}</span>
              <span
                className="badge"
                style={{ background: `${category.color}22`, color: category.color, fontSize: 11, padding: '3px 8px' }}
              >
                {ticket.category}
              </span>
              <span
                className="badge"
                style={{ background: status.bg, color: status.color, fontSize: 11, padding: '3px 8px' }}
              >
                {status.icon} <span className="ms-1">{status.label}</span>
              </span>
            </div>
            <h6 style={{ color: '#fff', fontWeight: 700, marginBottom: 4, fontSize: 16 }}>{matchName}</h6>
            <div className="d-flex flex-wrap gap-3 mt-1">
              <span style={{ color: '#94a3b8', fontSize: 13 }}>
                <FaCalendarAlt className="me-1" style={{ color: '#0ea5e9' }} />
                {formatDate(ticket.matchDate || match?.date)}
              </span>
              {(ticket.venue || match?.venue) && (
                <span style={{ color: '#94a3b8', fontSize: 13 }}>
                  <FaMapMarkerAlt className="me-1" style={{ color: '#f97316' }} />
                  {ticket.venue || match?.venue}
                </span>
              )}
            </div>
            <div className="d-flex flex-wrap gap-3 mt-2">
              <span style={{ color: '#64748b', fontSize: 12 }}>
                <FaHashtag className="me-1" />
                <span style={{ color: '#0ea5e9', fontWeight: 600 }}>{ticket.bookingId}</span>
              </span>
              <span style={{ color: '#64748b', fontSize: 12 }}>
                Booked: {formatDate(ticket.createdAt || ticket.bookedAt)}
              </span>
            </div>
          </div>

          {/* Right: price & quantity */}
          <div className="d-flex flex-column align-items-end gap-2">
            <div className="text-end">
              <div style={{ color: '#64748b', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}>Total</div>
              <div style={{ color: '#f97316', fontWeight: 800, fontSize: 22 }}>${ticket.totalPrice}</div>
              <div style={{ color: '#64748b', fontSize: 12 }}>
                {ticket.quantity} ticket{ticket.quantity > 1 ? 's' : ''} Ã— ${ticket.pricePerTicket}
              </div>
            </div>
            <button
              className="btn btn-sm"
              style={{ background: '#0f172a', color: '#94a3b8', border: '1px solid #334155', fontSize: 12 }}
              onClick={() => onPrint(ticket)}
            >
              <FaPrint className="me-1" /> Print
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MyTicketsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getUserTickets } = useTicket();
  const { matches } = useMatch();
  const { teams } = useLeague();
  const toast = useToast();

  const [activeFilter, setActiveFilter] = useState('All');

  const userTickets = useMemo(() => {
    if (!user?.id) return [];
    return getUserTickets(user.id) || [];
  }, [getUserTickets, user]);

  const filteredTickets = useMemo(() => {
    if (activeFilter === 'All') return userTickets;
    return userTickets.filter(t => t.status === activeFilter);
  }, [userTickets, activeFilter]);

  const counts = useMemo(() => {
    const c = { All: userTickets.length };
    ['Pending', 'Approved', 'Cancelled'].forEach(s => {
      c[s] = userTickets.filter(t => t.status === s).length;
    });
    return c;
  }, [userTickets]);

  const handlePrint = (ticket) => {
    toast.info('Ticket ready to print!');
  };

  return (
    <UserLayout>
      <div className="container py-4" style={{ maxWidth: 860 }}>
        {/* Header */}
        <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-3">
          <div className="d-flex align-items-center gap-3">
            <h2 style={{ color: '#fff', fontWeight: 700, margin: 0 }}>
              <FaTicketAlt className="me-2" style={{ color: '#0ea5e9' }} />
              My Tickets
            </h2>
            <span
              className="badge"
              style={{ background: '#0ea5e922', color: '#0ea5e9', fontWeight: 700, fontSize: 15, padding: '5px 12px', borderRadius: 20 }}
            >
              {userTickets.length}
            </span>
          </div>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => navigate('/matches')}
          >
            <FaTicketAlt className="me-1" /> Book New Ticket
          </button>
        </div>

        {/* Filter tabs */}
        <div className="d-flex gap-2 mb-4 flex-wrap">
          {FILTERS.map(filter => (
            <button
              key={filter}
              className="btn btn-sm"
              style={{
                background: activeFilter === filter ? '#0ea5e9' : '#1e293b',
                color: activeFilter === filter ? '#fff' : '#94a3b8',
                border: activeFilter === filter ? '1px solid #0ea5e9' : '1px solid #334155',
                borderRadius: 20,
                padding: '5px 14px',
                fontWeight: activeFilter === filter ? 600 : 400,
                transition: 'all 0.2s',
              }}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
              <span
                className="ms-2 badge"
                style={{
                  background: activeFilter === filter ? '#ffffff33' : '#0f172a',
                  color: '#fff',
                  fontSize: 11,
                  borderRadius: 10,
                }}
              >
                {counts[filter] || 0}
              </span>
            </button>
          ))}
        </div>

        {/* Tickets list */}
        {filteredTickets.length === 0 ? (
          <div className="text-center py-5">
            <FaInbox style={{ fontSize: 64, color: '#334155' }} />
            <h5 className="mt-3" style={{ color: '#64748b' }}>
              {activeFilter === 'All' ? 'No tickets yet' : `No ${activeFilter.toLowerCase()} tickets`}
            </h5>
            <p style={{ color: '#475569', fontSize: 14 }}>
              {activeFilter === 'All'
                ? 'Book your first ticket to see it here.'
                : `You have no tickets with status "${activeFilter}".`}
            </p>
            {activeFilter === 'All' && (
              <button className="btn btn-primary mt-2" onClick={() => navigate('/matches')}>
                Browse Matches
              </button>
            )}
          </div>
        ) : (
          filteredTickets.map(ticket => (
            <TicketCard
              key={ticket.bookingId || ticket.id}
              ticket={ticket}
              matches={matches}
              teams={teams}
              onPrint={handlePrint}
            />
          ))
        )}
      </div>
    </UserLayout>
  );
}

