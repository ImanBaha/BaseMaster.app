import React, { useEffect } from 'react';
import { AppState } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import ErrorBoundary from './components/ErrorBoundary';
import TabBar from './components/TabBar';
import BadgeToast from './components/BadgeToast';
import { Loading } from './components/ui';
import { ThemeProvider, useTheme } from './lib/theme';
import { LanguageProvider } from './lib/i18n';
import { AppProvider, useApp } from './lib/AppContext';
import { checkForAppUpdate } from './lib/updates';
import { pauseMusic, startMusic } from './lib/music';
import WelcomeScreen from './screens/WelcomeScreen';
import HomeScreen from './screens/HomeScreen';
import ConverterScreen from './screens/ConverterScreen';
import LearnScreen from './screens/LearnScreen';
import QuizScreen from './screens/QuizScreen';
import ProfileScreen from './screens/ProfileScreen';
import HistoryScreen from './screens/HistoryScreen';
import AchievementsScreen from './screens/AchievementsScreen';
import CheatSheetScreen from './screens/CheatSheetScreen';

SplashScreen.preventAutoHideAsync().catch(() => {});

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function Tabs() {
  return (
    <Tab.Navigator tabBar={props => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Convert" component={ConverterScreen} />
      <Tab.Screen name="Learn" component={LearnScreen} />
      <Tab.Screen name="Quiz" component={QuizScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function Root() {
  const { colors } = useTheme();
  const { loaded, profile, settings } = useApp();

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => {});
  }, [loaded]);

  // Look for an over-the-air update at start-up and whenever the app comes back
  useEffect(() => {
    checkForAppUpdate();
    const sub = AppState.addEventListener('change', next => {
      if (next === 'active') checkForAppUpdate();
    });
    return () => sub.remove();
  }, []);

  // Background music follows the Settings switch and stops while the app is hidden
  useEffect(() => {
    if (!loaded) return undefined;
    if (settings.music && AppState.currentState !== 'background') startMusic();
    else pauseMusic();
    const sub = AppState.addEventListener('change', next => {
      if (next === 'active' && settings.music) startMusic();
      else if (next !== 'active') pauseMusic();
    });
    return () => sub.remove();
  }, [loaded, settings.music]);

  if (!loaded) return <Loading />;

  const base = colors.isDark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: { ...base.colors, primary: colors.primary, background: colors.background, card: colors.card, text: colors.text, border: colors.border },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style={colors.isDark ? 'light' : 'dark'} />
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        {!profile ? (
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
        ) : (
          <>
            <Stack.Screen name="Main" component={Tabs} />
            <Stack.Screen name="History" component={HistoryScreen} />
            <Stack.Screen name="Achievements" component={AchievementsScreen} />
            <Stack.Screen name="CheatSheet" component={CheatSheetScreen} />
          </>
        )}
      </Stack.Navigator>
      <BadgeToast />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <ThemeProvider>
          <LanguageProvider>
            <AppProvider>
              <Root />
            </AppProvider>
          </LanguageProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
