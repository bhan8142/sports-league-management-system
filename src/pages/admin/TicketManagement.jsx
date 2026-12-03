import { useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import { useTicket } from '../../context/TicketContext';
import { useMatch } from '../../context/MatchContext';
import { useLeague } from '../../context/LeagueContext';
import { useNotification } from '../../context/NotificationContext';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/common/Badge';
import SearchBar from '../../components/common/SearchBar';
import EmptyState from '../../components/common/EmptyState';
import Pagination, { usePagination } from '../../components/common/Pagination';
import { FaCheckCircle, FaTimes, FaTicketAlt } from 'react-icons/fa';

export default function TicketManagement() {
  const { tickets, updateTicketStatus, getTotalRevenue } = useTicket();
  const { matches } = useMatch();
  const { teams } = useLeague();
  const { sendNotification } = useNotification();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const getMatch = (id) => matches.find(m => m.id === id);
  const getTeam = (id) => teams.find(t => t.id === id);

  const filtered = tickets.filter(t => {
    const ms = t.customerName?.toLowerCase().includes(search.toLowerCase()) || t.bookingId?.toLowerCase().includes(search.toLowerCase()) || t.customerEmail?.toLowerCase().includes(search.toLowerCase());
    const mst = !statusFilter || t.status === statusFilter;
    return ms && mst;
  }).sort((a, b) => new Date(b.bookingDate) - new Date(a.bookingDate));

  const { paginated, page, total, setPage } = usePagination(filtered, 10);

  const approve = (ticket) => {
    updateTicketStatus(ticket.id, 'Approved');
    sendNotification({
      type: 'ticket_booking',
      title: 'Ticket Approved!',
      message: `Your booking ${ticket.bookingId} has been approved!`,
      targetRole: 'user',
    });
    toast.success(`Booking ${ticket.bookingId} approved!`);
  };

  const cancel = (ticket) => {
    updateTicketStatus(ticket.id, 'Cancelled');
    sendNotification({
      type: 'ticket_booking',
      title: 'Booking Cancelled',
      message: `Your booking ${ticket.bookingId} has been cancelled.`,
      targetRole: 'user',
    });
    toast.warning(`Booking ${ticket.bookingId} cancelled.`);
  };

  const totalRevenue = getTotalRevenue();
  const categoryColors = { General: '#0ea5e9', Premium: '#f97316', VIP: '#a855f7' };

  return (
    <AdminLayout title="Ticket Management">
      <div className="page-header">
        <div>
          <h2 className="section-title">Ticket Management</h2>
          <p className="section-subtitle">View and manage all ticket bookings</p>
        </div>
        <div style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 10, padding: '12px 20px', textAlign: 'right' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, color: 'var(--accent-green)' }}>${totalRevenue.toLocaleString()}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Total Revenue (Approved)</div>
        </div>
      </div>

      {/* Stats */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Total Bookings', value: tickets.length, color: '#0ea5e9' },
          { label: 'Approved', value: tickets.filter(t => t.status === 'Approved').length, color: '#22c55e' },
          { label: 'Pending', value: tickets.filter(t => t.status === 'Pending').length, color: '#eab308' },
          { label: 'Cancelled', value: tickets.filter(t => t.status === 'Cancelled').length, color: '#ef4444' },
        ].map(s => (
          <div key={s.label} className="col-sm-6 col-xl-3">
            <div className="stat-card">
              <div className="stat-icon" style={{ background: `${s.color}20` }}>
                <FaTicketAlt style={{ color: s.color, fontSize: 22 }} />
              </div>
              <div>
                <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="filter-bar mb-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by name, email or booking ID..." />
        <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="🎫" title="No bookings found" text="No ticket bookings match your search." />
      ) : (
        <>
          <div className="sp-table-wrap">
            <table className="sp-table">
              <thead>
                <tr><th>Booking ID</th><th>Customer</th><th>Match</th><th>Category</th><th>Qty</th><th>Total</th><th>Date</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {paginated.map(ticket => {
                  const match = getMatch(ticket.matchId);
                  const ht = match ? getTeam(match.homeTeamId) : null;
                  const at = match ? getTeam(match.awayTeamId) : null;
                  return (
                    <tr key={ticket.id}>
                      <td><span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: 'var(--accent-blue)' }}>{ticket.bookingId}</span></td>
                      <td>
                        <div style={{ fontSize: 13 }}>
                          <div style={{ fontWeight: 600 }}>{ticket.customerName}</div>
                          <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>{ticket.customerEmail}</div>
                        </div>
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{ht?.shortName} vs {at?.shortName}<br /><span style={{ color: 'var(--text-muted)' }}>{match?.date}</span></td>
                      <td>
                        <span style={{ padding: '3px 10px', borderRadius: '99px', fontSize: 11, fontWeight: 600, background: `${categoryColors[ticket.category] || '#0ea5e9'}20`, color: categoryColors[ticket.category] || '#0ea5e9', textTransform: 'uppercase' }}>
                          {ticket.category}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 600 }}>{ticket.quantity}</td>
                      <td style={{ fontWeight: 700, color: 'var(--accent-green)' }}>${ticket.totalPrice}</td>
                      <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{ticket.bookingDate}</td>
                      <td><StatusBadge status={ticket.status} /></td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {ticket.status === 'Pending' && (
                            <>
                              <button className="btn-sport-icon" title="Approve" style={{ background: 'rgba(34,197,94,0.1)', color: 'var(--accent-green)' }} onClick={() => approve(ticket)}><FaCheckCircle size={14} /></button>
                              <button className="btn-sport-icon" title="Cancel" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--accent-red)' }} onClick={() => cancel(ticket)}><FaTimes size={14} /></button>
                            </>
                          )}
                          {ticket.status === 'Approved' && (
                            <button className="btn-sport-icon" title="Cancel" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--accent-red)' }} onClick={() => cancel(ticket)}><FaTimes size={14} /></button>
                          )}
                          {ticket.status === 'Cancelled' && (
                            <button className="btn-sport-icon" title="Re-approve" style={{ background: 'rgba(34,197,94,0.1)', color: 'var(--accent-green)' }} onClick={() => approve(ticket)}><FaCheckCircle size={14} /></button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination current={page} total={total} onPage={setPage} />
        </>
      )}
    </AdminLayout>
  );
}
