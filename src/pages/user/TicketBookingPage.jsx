import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FaTicketAlt, FaMapMarkerAlt, FaCalendarAlt, FaUser,
  FaEnvelope, FaPhone, FaCheckCircle, FaTrophy, FaArrowRight,
  FaArrowLeft, FaShieldAlt, FaStar, FaCrown
} from 'react-icons/fa';
import UserLayout from '../../layouts/UserLayout';
import { useMatch } from '../../context/MatchContext';
import { useLeague } from '../../context/LeagueContext';
import { useAuth } from '../../context/AuthContext';
import { useTicket } from '../../context/TicketContext';
import { useToast } from '../../context/ToastContext';

const TICKET_CATEGORIES = [
  {
    id: 'General',
    label: 'General',
    price: 25,
    maxSeats: 500,
    icon: <FaShieldAlt />,
    color: '#0ea5e9',
    description: 'Standard seating with great views of the action. Perfect for casual fans.',
  },
  {
    id: 'Premium',
    label: 'Premium',
    price: 75,
    maxSeats: 100,
    icon: <FaStar />,
    color: '#f97316',
    description: 'Enhanced seating with better sightlines, dedicated entry, and complimentary refreshments.',
  },
  {
    id: 'VIP',
    label: 'VIP',
    price: 150,
    maxSeats: 50,
    icon: <FaCrown />,
    color: '#a855f7',
    description: 'Exclusive lounge access, premium seating, meet & greet opportunities, and gourmet catering.',
  },
];

function StepIndicator({ currentStep }) {
  const steps = ['Select Tickets', 'Your Details', 'Confirm'];
  return (
    <div className="d-flex align-items-center justify-content-center mb-4">
      {steps.map((label, idx) => {
        const step = idx + 1;
        const isCompleted = currentStep > step;
        const isActive = currentStep === step;
        return (
          <React.Fragment key={step}>
            <div className="d-flex flex-column align-items-center">
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: 16,
                  background: isCompleted ? '#22c55e' : isActive ? '#0ea5e9' : '#1e293b',
                  color: isCompleted || isActive ? '#fff' : '#64748b',
                  border: isActive ? '2px solid #0ea5e9' : isCompleted ? '2px solid #22c55e' : '2px solid #334155',
                  transition: 'all 0.3s',
                }}
              >
                {isCompleted ? <FaCheckCircle /> : step}
              </div>
              <span style={{ fontSize: 11, marginTop: 4, color: isActive ? '#0ea5e9' : '#64748b', fontWeight: isActive ? 600 : 400 }}>
                {label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div style={{ flex: 1, height: 2, background: currentStep > step ? '#22c55e' : '#1e293b', margin: '0 8px', marginBottom: 20 }} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default function TicketBookingPage() {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const { matches } = useMatch();
  const { leagues, teams } = useLeague();
  const { user } = useAuth();
  const { bookTicket } = useTicket();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState('General');
  const [quantity, setQuantity] = useState(1);
  const [customerDetails, setCustomerDetails] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    specialRequests: '',
  });
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);

  const match = matches?.find(m => String(m.id) === String(matchId));
  const homeTeam = teams?.find(t => String(t.id) === String(match?.homeTeamId));
  const awayTeam = teams?.find(t => String(t.id) === String(match?.awayTeamId));
  const league = leagues?.find(l => String(l.id) === String(match?.leagueId));

  const categoryObj = TICKET_CATEGORIES.find(c => c.id === selectedCategory);
  const totalPrice = categoryObj ? categoryObj.price * quantity : 0;

  const matchName = match
    ? `${homeTeam?.name || 'Home'} vs ${awayTeam?.name || 'Away'}`
    : 'Match';

  const formatDate = (dateStr) => {
    if (!dateStr) return 'TBD';
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
  };

  const handleDetailChange = (e) => {
    setCustomerDetails(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleConfirmBooking = async () => {
    setLoading(true);
    try {
      const result = await bookTicket({
        matchId,
        userId: user?.id,
        userName: customerDetails.fullName,
        userEmail: customerDetails.email,
        phone: customerDetails.phone,
        specialRequests: customerDetails.specialRequests,
        category: selectedCategory,
        quantity,
        pricePerTicket: categoryObj.price,
        totalPrice,
        matchName,
        venue: match?.venue || '',
        matchDate: match?.date || '',
      });
      setBooking(result);
      toast.success('Booking confirmed!');
    } catch (err) {
      toast.error('Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!match) {
    return (
      <UserLayout>
        <div className="container py-5 text-center">
          <FaTicketAlt style={{ fontSize: 64, color: '#334155' }} />
          <h3 className="mt-3" style={{ color: '#94a3b8' }}>Match not found</h3>
          <button className="btn btn-primary mt-3" onClick={() => navigate('/matches')}>
            Browse Matches
          </button>
        </div>
      </UserLayout>
    );
  }

  if (booking) {
    return (
      <UserLayout>
        <div className="container py-5" style={{ maxWidth: 600 }}>
          <div className="card text-center p-5" style={{ background: '#1e293b', border: '1px solid #22c55e', borderRadius: 16 }}>
            <div style={{ fontSize: 72, color: '#22c55e' }}><FaCheckCircle /></div>
            <h2 className="mt-3 mb-1" style={{ color: '#fff', fontWeight: 700 }}>Booking Confirmed!</h2>
            <p style={{ color: '#94a3b8' }}>Your tickets have been booked successfully.</p>
            <div className="rounded p-3 my-3" style={{ background: '#0f172a', border: '1px solid #334155' }}>
              <div className="mb-2">
                <span style={{ color: '#64748b', fontSize: 13 }}>Booking ID</span>
                <div style={{ color: '#0ea5e9', fontWeight: 700, fontSize: 20, letterSpacing: 2 }}>
                  {booking.bookingId}
                </div>
              </div>
              <div className="row text-start g-2 mt-1">
                <div className="col-6">
                  <span style={{ color: '#64748b', fontSize: 12 }}>Match</span>
                  <div style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 600 }}>{matchName}</div>
                </div>
                <div className="col-6">
                  <span style={{ color: '#64748b', fontSize: 12 }}>Category</span>
                  <div style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 600 }}>{selectedCategory}</div>
                </div>
                <div className="col-6">
                  <span style={{ color: '#64748b', fontSize: 12 }}>Quantity</span>
                  <div style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 600 }}>{quantity} ticket{quantity > 1 ? 's' : ''}</div>
                </div>
                <div className="col-6">
                  <span style={{ color: '#64748b', fontSize: 12 }}>Total Paid</span>
                  <div style={{ color: '#f97316', fontSize: 14, fontWeight: 700 }}>${totalPrice}</div>
                </div>
              </div>
            </div>
            <div className="d-flex gap-3 justify-content-center mt-2">
              <button className="btn btn-outline-secondary" onClick={() => navigate('/matches')}>
                Browse Matches
              </button>
              <button className="btn btn-primary" onClick={() => navigate('/my-tickets')}>
                View My Tickets
              </button>
            </div>
          </div>
        </div>
      </UserLayout>
    );
  }

  return (
    <UserLayout>
      <div className="container py-4" style={{ maxWidth: 820 }}>
        {/* Header */}
        <div className="mb-4">
          <button className="btn btn-sm btn-outline-secondary mb-3" onClick={() => navigate(-1)}>
            <FaArrowLeft className="me-1" /> Back
          </button>
          <h2 style={{ color: '#fff', fontWeight: 700 }}>
            <FaTicketAlt className="me-2" style={{ color: '#0ea5e9' }} />
            Book Tickets
          </h2>
        </div>

        {/* Match info banner */}
        <div className="card mb-4 p-3" style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12 }}>
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
            <div className="d-flex align-items-center gap-3">
              <img
                src={homeTeam?.logo || `https://api.dicebear.com/7.x/initials/svg?seed=${homeTeam?.name}`}
                alt={homeTeam?.name}
                style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', background: '#0f172a' }}
              />
              <div>
                <div style={{ color: '#fff', fontWeight: 700, fontSize: 18 }}>{homeTeam?.name || 'Home'}</div>
                <div style={{ color: '#64748b', fontSize: 12 }}>Home</div>
              </div>
              <span style={{ color: '#f97316', fontWeight: 700, fontSize: 20, margin: '0 12px' }}>VS</span>
              <div className="text-end">
                <div style={{ color: '#fff', fontWeight: 700, fontSize: 18 }}>{awayTeam?.name || 'Away'}</div>
                <div style={{ color: '#64748b', fontSize: 12 }}>Away</div>
              </div>
              <img
                src={awayTeam?.logo || `https://api.dicebear.com/7.x/initials/svg?seed=${awayTeam?.name}`}
                alt={awayTeam?.name}
                style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', background: '#0f172a' }}
              />
            </div>
            <div className="d-flex flex-column gap-1">
              <span style={{ color: '#94a3b8', fontSize: 13 }}>
                <FaCalendarAlt className="me-1" style={{ color: '#0ea5e9' }} />
                {formatDate(match?.date)} {match?.time && `at ${match.time}`}
              </span>
              <span style={{ color: '#94a3b8', fontSize: 13 }}>
                <FaMapMarkerAlt className="me-1" style={{ color: '#f97316' }} />
                {match?.venue || 'Venue TBD'}
              </span>
              {league && (
                <span style={{ color: '#94a3b8', fontSize: 13 }}>
                  <FaTrophy className="me-1" style={{ color: '#a855f7' }} />
                  {league.name}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Step Indicator */}
        <StepIndicator currentStep={step} />

        {/* Step 1: Select Tickets */}
        {step === 1 && (
          <div>
            <h5 style={{ color: '#e2e8f0', marginBottom: 16 }}>Select Ticket Category</h5>
            <div className="d-flex flex-column gap-3">
              {TICKET_CATEGORIES.map(cat => (
                <div
                  key={cat.id}
                  className="card p-3"
                  style={{
                    background: selectedCategory === cat.id ? '#0f172a' : '#1e293b',
                    border: `2px solid ${selectedCategory === cat.id ? cat.color : '#334155'}`,
                    borderRadius: 12,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                    <div className="d-flex align-items-center gap-3">
                      <div style={{
                        width: 48, height: 48, borderRadius: 10,
                        background: `${cat.color}22`, display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                        color: cat.color, fontSize: 22,
                      }}>
                        {cat.icon}
                      </div>
                      <div>
                        <div style={{ color: '#fff', fontWeight: 700, fontSize: 17 }}>{cat.label}</div>
                        <div style={{ color: '#94a3b8', fontSize: 13 }}>{cat.description}</div>
                        <div style={{ color: '#64748b', fontSize: 12, marginTop: 2 }}>
                          Max {cat.maxSeats} seats available
                        </div>
                      </div>
                    </div>
                    <div className="d-flex flex-column align-items-end gap-2">
                      <span style={{ color: cat.color, fontWeight: 700, fontSize: 22 }}>${cat.price}</span>
                      <span style={{ color: '#64748b', fontSize: 12 }}>per ticket</span>
                      {selectedCategory === cat.id && (
                        <div className="d-flex align-items-center gap-2 mt-1">
                          <button
                            className="btn btn-sm"
                            style={{ background: '#1e293b', color: '#fff', border: '1px solid #334155', width: 32, height: 32, padding: 0 }}
                            onClick={(e) => { e.stopPropagation(); setQuantity(q => Math.max(1, q - 1)); }}
                          >âˆ’</button>
                          <span style={{ color: '#fff', fontWeight: 700, minWidth: 24, textAlign: 'center' }}>{quantity}</span>
                          <button
                            className="btn btn-sm"
                            style={{ background: '#1e293b', color: '#fff', border: '1px solid #334155', width: 32, height: 32, padding: 0 }}
                            onClick={(e) => { e.stopPropagation(); setQuantity(q => Math.min(10, q + 1)); }}
                          >+</button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary bar */}
            <div className="d-flex align-items-center justify-content-between mt-4 p-3 rounded" style={{ background: '#1e293b', border: '1px solid #334155' }}>
              <div>
                <span style={{ color: '#64748b', fontSize: 13 }}>
                  {quantity} Ã— {selectedCategory} @ ${categoryObj?.price} each
                </span>
              </div>
              <div className="d-flex align-items-center gap-3">
                <span style={{ color: '#f97316', fontWeight: 700, fontSize: 20 }}>${totalPrice}</span>
                <button className="btn btn-primary" onClick={() => setStep(2)}>
                  Continue <FaArrowRight className="ms-1" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Customer Details */}
        {step === 2 && (
          <div>
            <h5 style={{ color: '#e2e8f0', marginBottom: 16 }}>Customer Details</h5>
            <div className="card p-4" style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12 }}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label" style={{ color: '#94a3b8', fontSize: 13 }}>
                    <FaUser className="me-1" /> Full Name *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="fullName"
                    value={customerDetails.fullName}
                    onChange={handleDetailChange}
                    style={{ background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                    placeholder="Your full name"
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label" style={{ color: '#94a3b8', fontSize: 13 }}>
                    <FaEnvelope className="me-1" /> Email *
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    name="email"
                    value={customerDetails.email}
                    onChange={handleDetailChange}
                    style={{ background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                    placeholder="your@email.com"
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label" style={{ color: '#94a3b8', fontSize: 13 }}>
                    <FaPhone className="me-1" /> Phone Number
                  </label>
                  <input
                    type="tel"
                    className="form-control"
                    name="phone"
                    value={customerDetails.phone}
                    onChange={handleDetailChange}
                    style={{ background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
                <div className="col-12">
                  <label className="form-label" style={{ color: '#94a3b8', fontSize: 13 }}>Special Requests</label>
                  <textarea
                    className="form-control"
                    name="specialRequests"
                    value={customerDetails.specialRequests}
                    onChange={handleDetailChange}
                    rows={3}
                    style={{ background: '#0f172a', border: '1px solid #334155', color: '#fff', resize: 'vertical' }}
                    placeholder="Accessibility needs, dietary preferences, etc."
                  />
                </div>
              </div>
            </div>
            <div className="d-flex justify-content-between mt-4">
              <button className="btn btn-outline-secondary" onClick={() => setStep(1)}>
                <FaArrowLeft className="me-1" /> Back
              </button>
              <button
                className="btn btn-primary"
                onClick={() => setStep(3)}
                disabled={!customerDetails.fullName || !customerDetails.email}
              >
                Review Booking <FaArrowRight className="ms-1" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Confirm */}
        {step === 3 && (
          <div>
            <h5 style={{ color: '#e2e8f0', marginBottom: 16 }}>Confirm Your Booking</h5>
            <div className="card p-4 mb-3" style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12 }}>
              <h6 style={{ color: '#94a3b8', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 }}>Booking Summary</h6>
              <div className="row g-3">
                <div className="col-12">
                  <div style={{ color: '#64748b', fontSize: 12 }}>Match</div>
                  <div style={{ color: '#fff', fontWeight: 600 }}>{matchName}</div>
                </div>
                <div className="col-md-6">
                  <div style={{ color: '#64748b', fontSize: 12 }}>Date & Time</div>
                  <div style={{ color: '#e2e8f0' }}>{formatDate(match?.date)} {match?.time}</div>
                </div>
                <div className="col-md-6">
                  <div style={{ color: '#64748b', fontSize: 12 }}>Venue</div>
                  <div style={{ color: '#e2e8f0' }}>{match?.venue || 'TBD'}</div>
                </div>
                <div className="col-md-4">
                  <div style={{ color: '#64748b', fontSize: 12 }}>Category</div>
                  <div style={{ color: categoryObj?.color, fontWeight: 600 }}>{selectedCategory}</div>
                </div>
                <div className="col-md-4">
                  <div style={{ color: '#64748b', fontSize: 12 }}>Quantity</div>
                  <div style={{ color: '#e2e8f0' }}>{quantity} ticket{quantity > 1 ? 's' : ''}</div>
                </div>
                <div className="col-md-4">
                  <div style={{ color: '#64748b', fontSize: 12 }}>Price/Ticket</div>
                  <div style={{ color: '#e2e8f0' }}>${categoryObj?.price}</div>
                </div>
                <div className="col-12">
                  <hr style={{ borderColor: '#334155' }} />
                  <div style={{ color: '#64748b', fontSize: 12 }}>Contact Name</div>
                  <div style={{ color: '#e2e8f0' }}>{customerDetails.fullName}</div>
                </div>
                <div className="col-md-6">
                  <div style={{ color: '#64748b', fontSize: 12 }}>Email</div>
                  <div style={{ color: '#e2e8f0' }}>{customerDetails.email}</div>
                </div>
                {customerDetails.phone && (
                  <div className="col-md-6">
                    <div style={{ color: '#64748b', fontSize: 12 }}>Phone</div>
                    <div style={{ color: '#e2e8f0' }}>{customerDetails.phone}</div>
                  </div>
                )}
                {customerDetails.specialRequests && (
                  <div className="col-12">
                    <div style={{ color: '#64748b', fontSize: 12 }}>Special Requests</div>
                    <div style={{ color: '#e2e8f0' }}>{customerDetails.specialRequests}</div>
                  </div>
                )}
              </div>
              <div className="mt-3 p-3 rounded d-flex align-items-center justify-content-between" style={{ background: '#0f172a', border: '1px solid #f97316' }}>
                <span style={{ color: '#94a3b8', fontWeight: 500 }}>Total Amount</span>
                <span style={{ color: '#f97316', fontWeight: 800, fontSize: 28 }}>${totalPrice}</span>
              </div>
            </div>
            <div className="d-flex justify-content-between mt-2">
              <button className="btn btn-outline-secondary" onClick={() => setStep(2)}>
                <FaArrowLeft className="me-1" /> Back
              </button>
              <button
                className="btn btn-success px-4"
                onClick={handleConfirmBooking}
                disabled={loading}
              >
                {loading ? (
                  <><span className="spinner-border spinner-border-sm me-2" /> Processing...</>
                ) : (
                  <><FaCheckCircle className="me-2" /> Confirm Booking</>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </UserLayout>
  );
}

