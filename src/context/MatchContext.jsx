import { createContext, useContext, useState, useEffect } from 'react';
import { SAMPLE_MATCHES, SAMPLE_NEWS } from '../data/dummyData';
import { storage, generateId } from '../utils/storage';

const MatchContext = createContext(null);

export function MatchProvider({ children }) {
  const [matches, setMatches] = useState([]);
  const [news, setNews] = useState([]);

  useEffect(() => {
    const storedMatches = storage.get('matches') || SAMPLE_MATCHES;
    const storedNews = storage.get('news') || SAMPLE_NEWS;
    setMatches(storedMatches);
    setNews(storedNews);
    if (!storage.get('matches')) storage.set('matches', storedMatches);
    if (!storage.get('news')) storage.set('news', storedNews);
  }, []);

  const save = (key, setter, data) => { setter(data); storage.set(key, data); };

  // Matches
  const addMatch = (data) => {
    const match = {
      ...data,
      id: generateId('match'),
      homeScore: null,
      awayScore: null,
      timer: 0,
      events: [],
      commentary: [],
    };
    save('matches', setMatches, [...matches, match]);
    return match;
  };
  const updateMatch = (id, data) => {
    const updated = matches.map(m => m.id === id ? { ...m, ...data } : m);
    save('matches', setMatches, updated);
  };
  const deleteMatch = (id) => {
    save('matches', setMatches, matches.filter(m => m.id !== id));
  };

  // Live score update
  const updateLiveScore = (id, homeScore, awayScore, timer, events, commentary) => {
    const updated = matches.map(m =>
      m.id === id
        ? { ...m, homeScore, awayScore, timer, events: events || m.events, commentary: commentary || m.commentary }
        : m
    );
    save('matches', setMatches, updated);
  };

  const addMatchEvent = (matchId, event) => {
    const updated = matches.map(m =>
      m.id === matchId ? { ...m, events: [...(m.events || []), event] } : m
    );
    save('matches', setMatches, updated);
  };

  const addCommentary = (matchId, text) => {
    const updated = matches.map(m =>
      m.id === matchId
        ? { ...m, commentary: [text, ...(m.commentary || [])] }
        : m
    );
    save('matches', setMatches, updated);
  };

  // News
  const addNews = (data) => {
    const article = { ...data, id: generateId('news'), publishDate: new Date().toISOString().split('T')[0] };
    save('news', setNews, [article, ...news]);
    return article;
  };
  const updateNews = (id, data) => {
    save('news', setNews, news.map(n => n.id === id ? { ...n, ...data } : n));
  };
  const deleteNews = (id) => {
    save('news', setNews, news.filter(n => n.id !== id));
  };

  return (
    <MatchContext.Provider value={{
      matches, news,
      addMatch, updateMatch, deleteMatch,
      updateLiveScore, addMatchEvent, addCommentary,
      addNews, updateNews, deleteNews,
    }}>
      {children}
    </MatchContext.Provider>
  );
}

export const useMatch = () => useContext(MatchContext);
