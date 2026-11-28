import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, Header, ProgressBar, Screen, SectionTitle } from '../components/ui';
import { useApp } from '../lib/AppContext';
import { useLanguage } from '../lib/i18n';
import { useTheme, useThemedStyles } from '../lib/theme';
import { BADGES, LESSON_COUNT, RANKS, computeStreaks, getRank, isEarned } from '../lib/progress';

// Ranks, streak calendar for the last 4 weeks, and every badge with its progress
export default function AchievementsScreen() {
  const { stats } = useApp();
  const { t } = useLanguage();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const rank = getRank(stats.xp);
  const streak = computeStreaks(stats.activeDays);
  const earned = BADGES.filter(badge => isEarned(badge, stats));

  // Last 28 days, oldest first, for the activity grid
  const active = new Set(stats.activeDays);
  const days = Array.from({ length: 28 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (27 - i));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return { key, on: active.has(key), today: i === 27 };
  });

  return (
    <Screen>
      <Header back title={t('Achievements')} subtitle={t('{n} of {total} badges', { n: earned.length, total: BADGES.length })} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Card>
          <View style={styles.streakRow}>
            <View style={styles.streakItem}>
              <Ionicons name="flame" size={30} color={streak.current ? '#FF5722' : colors.textFaint} />
              <Text style={styles.streakValue}>{streak.current}</Text>
              <Text style={styles.streakLabel}>{t('Current streak')}</Text>
            </View>
            <View style={styles.streakItem}>
              <Ionicons name="trophy" size={30} color="#FFC107" />
              <Text style={styles.streakValue}>{streak.best}</Text>
              <Text style={styles.streakLabel}>{t('Best streak')}</Text>
            </View>
          </View>
          <Text style={styles.gridTitle}>{t('Last 4 weeks')}</Text>
          <View style={styles.grid}>
            {days.map(day => (
              <View key={day.key} style={[styles.day, day.on && styles.dayOn, day.today && styles.dayToday]} />
            ))}
          </View>
          <Text style={styles.gridHint}>{t('Practise every day to grow your streak: convert, read or take a quiz.')}</Text>
        </Card>

        <SectionTitle>{t('Ranks')}</SectionTitle>
        <Card>
          {RANKS.map((item, i) => {
            const reached = stats.xp >= item.minXp;
            const isCurrent = i === rank.index;
            return (
              <View key={item.name} style={[styles.rankRow, i < RANKS.length - 1 && styles.rankDivider]}>
                <View style={[styles.rankIcon, { backgroundColor: reached ? item.color : colors.track }]}>
                  <Ionicons name={item.icon} size={18} color="#fff" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rankName, !reached && { color: colors.textFaint }]}>{t(item.name)}</Text>
                  <Text style={styles.rankXp}>{item.minXp} XP</Text>
                  {isCurrent && rank.next && <View style={{ marginTop: 6 }}><ProgressBar progress={rank.progress} color={item.color} height={6} /></View>}
                </View>
                {isCurrent && <Text style={[styles.current, { color: item.color }]}>{t('You')}</Text>}
                {reached && !isCurrent && <Ionicons name="checkmark-circle" size={20} color={colors.success} />}
              </View>
            );
          })}
        </Card>

        <SectionTitle>{t('Badges')}</SectionTitle>
        <View style={styles.badges}>
          {BADGES.map(badge => {
            const [current, target] = badge.progress(stats);
            const done = current >= target;
            return (
              <Card key={badge.id} style={[styles.badge, !done && { opacity: 0.85 }]}>
                <View style={[styles.badgeIcon, { backgroundColor: done ? badge.color : colors.track }]}>
                  <Ionicons name={done ? badge.icon : 'lock-closed'} size={24} color="#fff" />
                </View>
                <Text style={styles.badgeTitle}>{t(badge.title)}</Text>
                <Text style={styles.badgeText}>{t(badge.description, { n: LESSON_COUNT })}</Text>
                {!done && (
                  <View style={{ alignSelf: 'stretch', marginTop: 8 }}>
                    <ProgressBar progress={current / target} color={badge.color} height={6} />
                    <Text style={styles.badgeProgress}>{Math.min(current, target)}/{target}</Text>
                  </View>
                )}
              </Card>
            );
          })}
        </View>
      </ScrollView>
    </Screen>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  content: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: 40,
  },
  streakRow: {
    flexDirection: 'row',
  },
  streakItem: {
    flex: 1,
    alignItems: 'center',
  },
  streakValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.textStrong,
  },
  streakLabel: {
    fontSize: 12,
    color: colors.textMuted,
  },
  gridTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    marginTop: 16,
    marginBottom: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  day: {
    width: '12%',
    aspectRatio: 1,
    borderRadius: 6,
    backgroundColor: colors.track,
  },
  dayOn: {
    backgroundColor: colors.primary,
  },
  dayToday: {
    borderWidth: 2,
    borderColor: colors.textStrong,
  },
  gridHint: {
    fontSize: 12,
    color: colors.textFaint,
    marginTop: 10,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  rankDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
  },
  rankIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.textStrong,
  },
  rankXp: {
    fontSize: 12,
    color: colors.textMuted,
  },
  current: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  badge: {
    width: '47%',
    flexGrow: 1,
    alignItems: 'center',
  },
  badgeIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  badgeTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.textStrong,
    textAlign: 'center',
  },
  badgeText: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 2,
  },
  badgeProgress: {
    fontSize: 11,
    color: colors.textFaint,
    textAlign: 'center',
    marginTop: 4,
  },
});
