import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Chip, Screen } from '../components/ui';
import { useApp } from '../lib/AppContext';
import { LANGUAGES, useLanguage } from '../lib/i18n';
import { useTheme, useThemedStyles } from '../lib/theme';

// First start: replaces the old placeholder login (it accepted any username and password).
// Progress is kept on the phone, so all the app needs is a name to greet the learner.
const FEATURES = [
  { icon: 'swap-horizontal', text: 'Convert between any bases, with the working shown' },
  { icon: 'book', text: 'Learn from the textbook lessons, page by page' },
  { icon: 'game-controller', text: 'Practise with quizzes and a daily challenge' },
  { icon: 'trophy', text: 'Earn XP, ranks and badges as you improve' },
];

export default function WelcomeScreen() {
  const { setName } = useApp();
  const { t, language, setLanguage } = useLanguage();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [name, setNameText] = useState('');
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, [fade]);

  const valid = name.trim().length >= 2;

  return (
    <Screen edges={['top', 'bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.languages}>
            {Object.entries(LANGUAGES).map(([code, label]) => (
              <Chip key={code} label={label} selected={language === code} onPress={() => setLanguage(code)} />
            ))}
          </View>

          <Animated.View style={{ opacity: fade, transform: [{ translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}>
            <View style={styles.logoShadow}>
              <Image source={require('../assets/images/logo.png')} style={styles.logo} />
            </View>
            <Text style={styles.appName}>BaseMaster</Text>
            <Text style={styles.title}>{t('Master number bases')}</Text>
            <Text style={styles.subtitle}>{t('Binary, octal, decimal and hexadecimal made easy.')}</Text>

            <View style={styles.features}>
              {FEATURES.map(item => (
                <View key={item.icon} style={styles.feature}>
                  <View style={styles.featureIcon}>
                    <Ionicons name={item.icon} size={18} color={colors.primary} />
                  </View>
                  <Text style={styles.featureText}>{t(item.text)}</Text>
                </View>
              ))}
            </View>

            <Text style={styles.label}>{t('What should we call you?')}</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setNameText}
              placeholder={t('Your name')}
              placeholderTextColor={colors.placeholder}
              maxLength={30}
              autoCapitalize="words"
              returnKeyType="done"
              onSubmitEditing={() => valid && setName(name)}
            />
            <Button title={t("Let's start")} icon="arrow-forward" onPress={() => setName(name)} disabled={!valid} />
            <Text style={styles.note}>{t('Your progress is saved on this phone.')}</Text>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  languages: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginBottom: 12,
  },
  // The app icon, so the first screen matches the home screen icon and splash
  logoShadow: {
    alignSelf: 'center',
    borderRadius: 26,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 10,
  },
  logo: {
    width: 116,
    height: 116,
    borderRadius: 26,
  },
  appName: {
    fontSize: 30,
    fontWeight: '900',
    color: colors.primary,
    textAlign: 'center',
    marginTop: 14,
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.textStrong,
    textAlign: 'center',
    marginTop: 4,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 6,
  },
  features: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    marginVertical: 24,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.tint,
  },
  featureText: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textStrong,
    marginBottom: 8,
  },
  input: {
    height: 50,
    borderColor: colors.primary,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.inputBackground,
    marginBottom: 14,
  },
  note: {
    fontSize: 12,
    color: colors.textFaint,
    textAlign: 'center',
    marginTop: 12,
  },
});
