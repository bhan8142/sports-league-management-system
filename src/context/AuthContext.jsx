import { createContext, useContext, useState, useEffect } from 'react';
import { DEMO_USERS } from '../data/dummyData';
import { storage } from '../utils/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load registered users from storage, seed with demo users if empty
    const stored = storage.get('users');
    const allUsers = stored && stored.length > 0 ? stored : DEMO_USERS;
    setUsers(allUsers);
    if (!stored || stored.length === 0) storage.set('users', allUsers);

    // Restore session
    const session = storage.get('session');
    if (session) {
      const found = allUsers.find(u => u.id === session.id);
      if (found) setUser(found);
    }
    setLoading(false);
  }, []);

  const login = (email, password) => {
    const found = users.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!found) return { success: false, error: 'Invalid email or password.' };
    setUser(found);
    storage.set('session', { id: found.id });
    return { success: true, role: found.role };
  };

  const logout = () => {
    setUser(null);
    storage.remove('session');
  };

  const register = (data) => {
    const exists = users.find(u => u.email.toLowerCase() === data.email.toLowerCase());
    if (exists) return { success: false, error: 'Email already registered.' };
    const newUser = {
      id: `user-${Date.now()}`,
      name: data.name,
      email: data.email,
      password: data.password,
      role: 'user',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.email}&backgroundColor=0ea5e9`,
      joinDate: new Date().toISOString().split('T')[0],
      favoriteTeams: [],
      favoriteLeagues: [],
    };
    const updated = [...users, newUser];
    setUsers(updated);
    storage.set('users', updated);
    setUser(newUser);
    storage.set('session', { id: newUser.id });
    return { success: true, role: 'user' };
  };

  const updateProfile = (data) => {
    const updated = users.map(u => u.id === user.id ? { ...u, ...data } : u);
    setUsers(updated);
    setUser(prev => ({ ...prev, ...data }));
    storage.set('users', updated);
    storage.set('session', { id: user.id });
  };

  const toggleFavoriteTeam = (teamId) => {
    const favs = user.favoriteTeams || [];
    const updated = favs.includes(teamId) ? favs.filter(id => id !== teamId) : [...favs, teamId];
    updateProfile({ favoriteTeams: updated });
  };

  const toggleFavoriteLeague = (leagueId) => {
    const favs = user.favoriteLeagues || [];
    const updated = favs.includes(leagueId) ? favs.filter(id => id !== leagueId) : [...favs, leagueId];
    updateProfile({ favoriteLeagues: updated });
  };

  return (
    <AuthContext.Provider value={{ user, users, loading, login, logout, register, updateProfile, toggleFavoriteTeam, toggleFavoriteLeague }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
