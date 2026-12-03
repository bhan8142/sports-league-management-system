import { createContext, useContext, useState, useEffect } from 'react';
import { SAMPLE_LEAGUES, SAMPLE_TEAMS, SAMPLE_PLAYERS } from '../data/dummyData';
import { storage, generateId } from '../utils/storage';

const LeagueContext = createContext(null);

export function LeagueProvider({ children }) {
  const [leagues, setLeagues] = useState([]);
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);

  useEffect(() => {
    const storedLeagues = storage.get('leagues') || SAMPLE_LEAGUES;
    const storedTeams = storage.get('teams') || SAMPLE_TEAMS;
    const storedPlayers = storage.get('players') || SAMPLE_PLAYERS;
    setLeagues(storedLeagues);
    setTeams(storedTeams);
    setPlayers(storedPlayers);
    if (!storage.get('leagues')) storage.set('leagues', storedLeagues);
    if (!storage.get('teams')) storage.set('teams', storedTeams);
    if (!storage.get('players')) storage.set('players', storedPlayers);
  }, []);

  const save = (key, setter, data) => { setter(data); storage.set(key, data); };

  // Leagues
  const addLeague = (data) => {
    const league = { ...data, id: generateId('league'), createdAt: new Date().toISOString().split('T')[0], totalTeams: 0, totalMatches: 0 };
    save('leagues', setLeagues, [...leagues, league]);
    return league;
  };
  const updateLeague = (id, data) => {
    const updated = leagues.map(l => l.id === id ? { ...l, ...data } : l);
    save('leagues', setLeagues, updated);
  };
  const deleteLeague = (id) => {
    save('leagues', setLeagues, leagues.filter(l => l.id !== id));
    // cascade delete teams
    const remaining = teams.filter(t => t.leagueId !== id);
    save('teams', setTeams, remaining);
    save('players', setPlayers, players.filter(p => p.leagueId !== id));
  };

  // Teams
  const addTeam = (data) => {
    const team = { ...data, id: generateId('team'), totalPlayers: 0, wins: 0, draws: 0, losses: 0 };
    save('teams', setTeams, [...teams, team]);
    // Update league team count
    const updatedLeagues = leagues.map(l => l.id === data.leagueId ? { ...l, totalTeams: (l.totalTeams || 0) + 1 } : l);
    save('leagues', setLeagues, updatedLeagues);
    return team;
  };
  const updateTeam = (id, data) => {
    save('teams', setTeams, teams.map(t => t.id === id ? { ...t, ...data } : t));
  };
  const deleteTeam = (id) => {
    save('teams', setTeams, teams.filter(t => t.id !== id));
    save('players', setPlayers, players.filter(p => p.teamId !== id));
  };

  // Players
  const addPlayer = (data) => {
    const player = { ...data, id: generateId('player'), goals: 0, assists: 0, matchesPlayed: 0, yellowCards: 0, redCards: 0 };
    save('players', setPlayers, [...players, player]);
    const updatedTeams = teams.map(t => t.id === data.teamId ? { ...t, totalPlayers: (t.totalPlayers || 0) + 1 } : t);
    save('teams', setTeams, updatedTeams);
    return player;
  };
  const updatePlayer = (id, data) => {
    save('players', setPlayers, players.map(p => p.id === id ? { ...p, ...data } : p));
  };
  const deletePlayer = (id) => {
    const player = players.find(p => p.id === id);
    save('players', setPlayers, players.filter(p => p.id !== id));
    if (player) {
      const updatedTeams = teams.map(t => t.id === player.teamId ? { ...t, totalPlayers: Math.max(0, (t.totalPlayers || 1) - 1) } : t);
      save('teams', setTeams, updatedTeams);
    }
  };

  return (
    <LeagueContext.Provider value={{
      leagues, teams, players,
      addLeague, updateLeague, deleteLeague,
      addTeam, updateTeam, deleteTeam,
      addPlayer, updatePlayer, deletePlayer,
    }}>
      {children}
    </LeagueContext.Provider>
  );
}

export const useLeague = () => useContext(LeagueContext);
