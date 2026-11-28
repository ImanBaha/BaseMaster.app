import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { dayKey } from './bases';
import { XP, emptyStats, markActive, newBadges, quizXp } from './progress';

// Everything BaseMaster remembers on the phone: the learner's name, saved conversions,
// progress (XP, quizzes, lessons, streak days) and settings. Stored as one JSON value.
const STORAGE_KEY = 'basemaster:v2';
const MAX_HISTORY = 100;

const initialState = {
  profile: null, // { name, createdAt } once the Welcome screen is done
  history: [], // [{ id, input, fromBase, results, date, favourite }]
  stats: emptyStats(),
  settings: { music: false },
};

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(initialState);
  const [loaded, setLoaded] = useState(false);
  // Badges just earned, shown once by the BadgeToast in App.js
  const [celebrate, setCelebrate] = useState([]);
  const stateRef = useRef(state);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(raw => {
        if (!raw) return;
        const saved = JSON.parse(raw);
        // Merge so fields added in later versions get their defaults
        setState({
          ...initialState,
          ...saved,
          stats: { ...emptyStats(), ...saved.stats, bestScores: { ...emptyStats().bestScores, ...saved.stats?.bestScores } },
          settings: { ...initialState.settings, ...saved.settings },
        });
      })
      .catch(error => console.log('Could not load saved data:', error?.message))
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    stateRef.current = state;
    if (loaded) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, loaded]);

  // Applies a change to stats, marks today as active and queues any new badges
  const updateStats = useCallback((change) => {
    const before = stateRef.current.stats;
    const after = markActive(change(before));
    const earned = newBadges(before, after);
    if (earned.length) setCelebrate(list => [...list, ...earned]);
    setState(current => ({ ...current, stats: after }));
    return earned;
  }, []);

  const setName = useCallback((name) => {
    setState(current => ({
      ...current,
      profile: { createdAt: new Date().toISOString(), ...current.profile, name: name.trim() },
    }));
  }, []);

  const saveConversion = useCallback((entry) => {
    const item = { id: `${Date.now()}`, date: new Date().toISOString(), favourite: false, ...entry };
    setState(current => ({ ...current, history: [item, ...current.history].slice(0, MAX_HISTORY) }));
    updateStats(stats => ({ ...stats, conversions: stats.conversions + 1, xp: stats.xp + XP.conversion }));
  }, [updateStats]);

  const toggleFavourite = useCallback((id) => {
    setState(current => ({
      ...current,
      history: current.history.map(item => (item.id === id ? { ...item, favourite: !item.favourite } : item)),
    }));
  }, []);

  const removeConversion = useCallback((id) => {
    setState(current => ({ ...current, history: current.history.filter(item => item.id !== id) }));
  }, []);

  const clearHistory = useCallback(() => {
    // Starred conversions are kept
    setState(current => ({ ...current, history: current.history.filter(item => item.favourite) }));
  }, []);

  const markLessonRead = useCallback((index) => {
    if (stateRef.current.stats.lessonsRead.includes(index)) return;
    updateStats(stats => ({ ...stats, lessonsRead: [...stats.lessonsRead, index].sort((a, b) => a - b), xp: stats.xp + XP.lesson }));
  }, [updateStats]);

  // result: { level, levelXp, correct, total } -> XP gained
  const recordQuiz = useCallback(({ level, levelXp, correct, total }) => {
    const gained = quizXp(levelXp, correct, total);
    const perfect = total > 0 && correct === total;
    updateStats(stats => ({
      ...stats,
      xp: stats.xp + gained,
      quizzes: stats.quizzes + 1,
      perfectQuizzes: stats.perfectQuizzes + (perfect ? 1 : 0),
      perfectHard: stats.perfectHard + (perfect && level === 'hard' ? 1 : 0),
      correctAnswers: stats.correctAnswers + correct,
      answered: stats.answered + total,
      bestScores: { ...stats.bestScores, [level]: Math.max(stats.bestScores[level] || 0, correct) },
    }));
    return gained;
  }, [updateStats]);

  // Daily challenge: only the first correct answer of the day counts
  const completeDaily = useCallback((correct) => {
    const today = dayKey();
    if (stateRef.current.stats.dailyDone.includes(today)) return 0;
    if (!correct) {
      updateStats(stats => ({ ...stats, answered: stats.answered + 1 }));
      return 0;
    }
    updateStats(stats => ({
      ...stats,
      xp: stats.xp + XP.daily,
      correctAnswers: stats.correctAnswers + 1,
      answered: stats.answered + 1,
      dailyDone: [...stats.dailyDone, today].slice(-400),
    }));
    return XP.daily;
  }, [updateStats]);

  const setSetting = useCallback((key, value) => {
    setState(current => ({ ...current, settings: { ...current.settings, [key]: value } }));
  }, []);

  const resetProgress = useCallback(() => {
    setState(current => ({ ...current, stats: emptyStats(), history: [] }));
  }, []);

  const signOut = useCallback(() => {
    // Back to the Welcome screen; everything saved on the phone is removed
    setState(initialState);
  }, []);

  const dismissCelebration = useCallback(() => setCelebrate(list => list.slice(1)), []);

  const value = useMemo(() => ({
    ...state,
    loaded,
    celebrate: celebrate[0] || null,
    dismissCelebration,
    setName,
    saveConversion,
    toggleFavourite,
    removeConversion,
    clearHistory,
    markLessonRead,
    recordQuiz,
    completeDaily,
    setSetting,
    resetProgress,
    signOut,
  }), [state, loaded, celebrate, dismissCelebration, setName, saveConversion, toggleFavourite, removeConversion, clearHistory, markLessonRead, recordQuiz, completeDaily, setSetting, resetProgress, signOut]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
