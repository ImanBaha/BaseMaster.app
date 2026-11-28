import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// App colour palettes, built on BaseMaster's original coral (#FF6B6B) and soft pink.
// Screens read these through useTheme() instead of hard-coding colours, so they
// switch between light and dark mode.
const light = {
  isDark: false,
  gradient: ['#FFE5E5', '#FFF3F3', '#F8F8F8'], // main screen background
  heroGradient: ['#FF6B6B', '#FF8E8E'],
  background: '#F8F8F8',
  card: '#FFFFFF',
  cardAlt: '#FFF5F5',
  tint: '#FFE5E5',
  text: '#333333',
  textStrong: '#191919',
  textMuted: '#666666',
  textFaint: '#999999',
  border: '#F1D4D4',
  divider: '#F2E8E8',
  inputBackground: '#FFFFFF',
  placeholder: '#AAAAAA',
  primary: '#FF6B6B',
  primaryDark: '#E85555',
  onPrimary: '#FFFFFF',
  accent: '#6B8BFF',
  success: '#2E9E5B',
  successTint: '#D1FFD1',
  danger: '#E74C3C',
  dangerTint: '#FFE0DD',
  warning: '#FFB300',
  track: '#F2E1E1',
  tabBar: '#FFFFFF',
  tabActive: '#FF6B6B',
  tabInactive: '#A8A8A8',
  shadow: '#000000',
  mono: 'monospace',
};

const dark = {
  isDark: true,
  gradient: ['#2A1A1F', '#1E1619', '#151214'],
  heroGradient: ['#C94F4F', '#E06666'],
  background: '#151214',
  card: '#241D20',
  cardAlt: '#2E2529',
  tint: '#3A2A2E',
  text: '#ECE4E6',
  textStrong: '#FFFFFF',
  textMuted: '#B3A6AA',
  textFaint: '#7D7175',
  border: '#3D3135',
  divider: '#33292D',
  inputBackground: '#2E2529',
  placeholder: '#7D7175',
  primary: '#FF7B7B',
  primaryDark: '#FF6B6B',
  onPrimary: '#FFFFFF',
  accent: '#8FA6FF',
  success: '#5CC98A',
  successTint: '#1E3A2A',
  danger: '#FF6F61',
  dangerTint: '#43221F',
  warning: '#FFCA28',
  track: '#3D3135',
  tabBar: '#241D20',
  tabActive: '#FF7B7B',
  tabInactive: '#7D7175',
  shadow: '#000000',
  mono: 'monospace',
};

const ThemeContext = createContext({ colors: light, mode: 'system', setMode: () => {} });

const STORAGE_KEY = 'themeMode';

// mode is 'system' (follow the phone), 'light' or 'dark'
export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState('system');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(saved => { if (saved) setModeState(saved); })
      .catch(() => {});
  }, []);

  const setMode = (next) => {
    setModeState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  };

  const isDark = mode === 'dark' || (mode === 'system' && systemScheme === 'dark');
  const value = useMemo(() => ({ colors: isDark ? dark : light, mode, setMode }), [isDark, mode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

// const styles = useThemedStyles(makeStyles), with
// const makeStyles = (colors) => StyleSheet.create({ ... })
export const useThemedStyles = (makeStyles) => {
  const { colors } = useTheme();
  return useMemo(() => makeStyles(colors), [colors]);
};

export { light as lightColors, dark as darkColors, StyleSheet };
