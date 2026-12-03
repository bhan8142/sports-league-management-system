import { createContext, useContext, useState, useEffect } from 'react';
import { SAMPLE_TICKETS } from '../data/dummyData';
import { storage, generateId, generateBookingId } from '../utils/storage';

const TicketContext = createContext(null);

export function TicketProvider({ children }) {
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    const stored = storage.get('tickets') || SAMPLE_TICKETS;
    setTickets(stored);
    if (!storage.get('tickets')) storage.set('tickets', stored);
  }, []);

  const save = (data) => { setTickets(data); storage.set('tickets', data); };

  const bookTicket = (data) => {
    const ticket = {
      ...data,
      id: generateId('ticket'),
      bookingId: generateBookingId(),
      status: 'Pending',
      bookingDate: new Date().toISOString().split('T')[0],
      paymentMethod: 'Simulated Payment',
    };
    save([...tickets, ticket]);
    return ticket;
  };

  const updateTicketStatus = (id, status) => {
    save(tickets.map(t => t.id === id ? { ...t, status } : t));
  };

  const getUserTickets = (userId) => tickets.filter(t => t.userId === userId);

  const getMatchTickets = (matchId) => tickets.filter(t => t.matchId === matchId);

  const getTotalRevenue = () =>
    tickets.filter(t => t.status === 'Approved').reduce((sum, t) => sum + t.totalPrice, 0);

  return (
    <TicketContext.Provider value={{
      tickets, bookTicket, updateTicketStatus, getUserTickets, getMatchTickets, getTotalRevenue,
    }}>
      {children}
    </TicketContext.Provider>
  );
}

export const useTicket = () => useContext(TicketContext);
