import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../lib/AppContext';
import { useTheme, useThemedStyles } from '../lib/theme';
import { useLanguage } from '../lib/i18n';
import { LESSON_COUNT } from '../lib/progress';

// Slides in from the top when a badge is earned, then hides itself after 3.5 s
export default function BadgeToast() {
  const { celebrate, dismissCelebration } = useApp();
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const slide = useRef(new Animated.Value(-160)).current;

  useEffect(() => {
    if (!celebrate) return undefined;
    slide.setValue(-160);
    Animated.spring(slide, { toValue: 0, useNativeDriver: true, friction: 7 }).start();
    const timer = setTimeout(() => {
      Animated.timing(slide, { toValue: -160, duration: 250, useNativeDriver: true }).start(() => dismissCelebration());
    }, 3500);
    return () => clearTimeout(timer);
  }, [celebrate, slide, dismissCelebration]);

  if (!celebrate) return null;
  return (
    <Animated.View pointerEvents="box-none" style={[styles.wrap, { top: insets.top + 8, transform: [{ translateY: slide }] }]}>
      <TouchableOpacity activeOpacity={0.9} onPress={dismissCelebration} style={styles.toast}>
        <View style={[styles.icon, { backgroundColor: celebrate.color }]}>
          <Ionicons name={celebrate.icon} size={22} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.kicker}>{t('Badge unlocked!')}</Text>
          <Text style={styles.title}>{t(celebrate.title)}</Text>
          <Text style={styles.text} numberOfLines={1}>{t(celebrate.description, { n: LESSON_COUNT })}</Text>
        </View>
        <Ionicons name="sparkles" size={20} color={colors.warning} />
      </TouchableOpacity>
    </Animated.View>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 100,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kicker: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.primary,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textStrong,
  },
  text: {
    fontSize: 13,
    color: colors.textMuted,
  },
});
