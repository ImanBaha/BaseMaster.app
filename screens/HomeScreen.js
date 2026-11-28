import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Card, Screen, SectionTitle, TAB_BAR_SPACE } from '../components/ui';
import { useApp } from '../lib/AppContext';
import { useLanguage } from '../lib/i18n';
import { useTheme, useThemedStyles } from '../lib/theme';
import { baseInfo, dailyQuestion, dayKey } from '../lib/bases';
import { BADGES, computeStreaks, getRank, isEarned, XP } from '../lib/progress';
import { TIPS } from '../lib/lessons';

const TOOLS = [
  { route: 'Convert', icon: 'swap-horizontal', title: 'Converter', text: 'Any base, live' },
  { route: 'Learn', icon: 'book', title: 'Lessons', text: '9 textbook pages' },
  { route: 'Quiz', icon: 'game-controller', title: 'Quiz', text: '3 levels' },
  { route: 'History', icon: 'time', title: 'History', text: 'Saved results' },
];

const greetingKey = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning, {name}';
  if (hour < 18) return 'Good afternoon, {name}';
  return 'Good evening, {name}';
};

export default function HomeScreen({ navigation }) {
  const { profile, stats, completeDaily } = useApp();
  const { t } = useLanguage();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const rank = getRank(stats.xp);
  const streak = computeStreaks(stats.activeDays);
  const earned = BADGES.filter(badge => isEarned(badge, stats)).length;
  const today = dayKey();
  const daily = useMemo(() => dailyQuestion(), [today]);
  const doneToday = stats.dailyDone.includes(today);
  const [picked, setPicked] = useState(null);
  const tip = TIPS[Math.floor(Date.now() / 86400000) % TIPS.length];

  const answerDaily = (option) => {
    if (picked || doneToday) return;
    setPicked(option);
    completeDaily(option === daily.answer);
  };

  const optionStyle = (option) => {
    const revealed = picked || doneToday;
    if (!revealed) return null;
    if (option === daily.answer) return { backgroundColor: colors.successTint, borderColor: colors.success };
    if (option === picked) return { backgroundColor: colors.dangerTint, borderColor: colors.danger };
    return { opacity: 0.6 };
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.top}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>{t(greetingKey(), { name: profile?.name || '' })}</Text>
            <Text style={styles.sub}>{t('Ready to practise number bases?')}</Text>
          </View>
          <TouchableOpacity style={styles.avatar} onPress={() => navigation.navigate('Profile')}>
            <Text style={styles.avatarText}>{(profile?.name || '?').charAt(0).toUpperCase()}</Text>
          </TouchableOpacity>
        </View>

        {/* Rank and XP */}
        <TouchableOpacity activeOpacity={0.9} onPress={() => navigation.navigate('Achievements')}>
          <LinearGradient colors={colors.heroGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
            <View style={styles.heroRow}>
              <View style={styles.rankIcon}>
                <Ionicons name={rank.icon} size={26} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.heroLabel}>{t('Your rank')}</Text>
                <Text style={styles.heroRank}>{t(rank.name)}</Text>
              </View>
              <Text style={styles.heroXp}>{stats.xp} XP</Text>
            </View>
            <View style={styles.heroBar}>
              <View style={[styles.heroFill, { width: `${rank.progress * 100}%` }]} />
            </View>
            <Text style={styles.heroHint}>
              {rank.next ? t('{n} XP to {rank}', { n: rank.xpToNext, rank: t(rank.next.name) }) : t('Top rank reached!')}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Streak and badges */}
        <View style={styles.statRow}>
          <Card style={styles.stat} onPress={() => navigation.navigate('Achievements')}>
            <Ionicons name="flame" size={26} color={streak.current ? '#FF5722' : colors.textFaint} />
            <View>
              <Text style={styles.statValue}>{t(streak.current === 1 ? '{n} day' : '{n} days', { n: streak.current })}</Text>
              <Text style={styles.statLabel}>{t('Streak')}</Text>
            </View>
          </Card>
          <Card style={styles.stat} onPress={() => navigation.navigate('Achievements')}>
            <Ionicons name="medal" size={26} color="#FFC107" />
            <View>
              <Text style={styles.statValue}>{earned}/{BADGES.length}</Text>
              <Text style={styles.statLabel}>{t('Badges')}</Text>
            </View>
          </Card>
        </View>

        {/* Daily challenge */}
        <SectionTitle right={<Text style={styles.reward}>+{XP.daily} XP</Text>}>{t('Daily challenge')}</SectionTitle>
        <Card>
          <Text style={styles.question}>
            {t('Convert from {from} to {to}', {
              from: t(baseInfo(daily.from).name, { n: daily.from }),
              to: t(baseInfo(daily.to).name, { n: daily.to }),
            })}
          </Text>
          <Text style={styles.prompt}>
            {daily.prompt}<Text style={styles.subscript}>{daily.from}</Text>
          </Text>
          <View style={styles.options}>
            {daily.options.map(option => (
              <TouchableOpacity key={option} style={[styles.option, optionStyle(option)]} onPress={() => answerDaily(option)} disabled={!!picked || doneToday}>
                <Text style={styles.optionText}>{option}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {(picked || doneToday) && (
            <Text style={[styles.feedback, { color: picked && picked !== daily.answer ? colors.danger : colors.success }]}>
              {picked && picked !== daily.answer
                ? t('Not quite. The answer is {answer}. Come back tomorrow for a new one!', { answer: daily.answer })
                : t('Solved! Come back tomorrow for a new challenge.')}
            </Text>
          )}
        </Card>

        {/* Tools */}
        <SectionTitle>{t('Tools')}</SectionTitle>
        <View style={styles.grid}>
          {TOOLS.map(tool => (
            <Card key={tool.route} style={styles.tool} onPress={() => navigation.navigate(tool.route)}>
              <View style={styles.toolIcon}>
                <Ionicons name={tool.icon} size={26} color={colors.onPrimary} />
              </View>
              <Text style={styles.toolTitle}>{t(tool.title)}</Text>
              <Text style={styles.toolText}>{t(tool.text)}</Text>
            </Card>
          ))}
        </View>

        {/* Tip of the day */}
        <Card style={styles.tip}>
          <Ionicons name="bulb" size={22} color={colors.warning} />
          <View style={{ flex: 1 }}>
            <Text style={styles.tipTitle}>{t('Did you know?')}</Text>
            <Text style={styles.tipText}>{t(tip)}</Text>
          </View>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: TAB_BAR_SPACE,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textStrong,
  },
  sub: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 2,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.onPrimary,
    fontSize: 20,
    fontWeight: 'bold',
  },
  hero: {
    borderRadius: 20,
    padding: 18,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rankIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLabel: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
  },
  heroRank: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  heroXp: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  heroBar: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginTop: 16,
    overflow: 'hidden',
  },
  heroFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: '#fff',
  },
  heroHint: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    marginTop: 8,
  },
  statRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  stat: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statValue: {
    fontSize: 17,
    fontWeight: 'bold',
    color: colors.textStrong,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textMuted,
  },
  reward: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.primary,
  },
  question: {
    fontSize: 14,
    color: colors.textMuted,
  },
  prompt: {
    fontSize: 30,
    fontWeight: 'bold',
    color: colors.textStrong,
    fontFamily: colors.mono,
    marginVertical: 8,
  },
  subscript: {
    fontSize: 14,
    color: colors.primary,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  option: {
    width: '48%',
    flexGrow: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.cardAlt,
    alignItems: 'center',
  },
  optionText: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    fontFamily: colors.mono,
  },
  feedback: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tool: {
    width: '47%',
    flexGrow: 1,
  },
  toolIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  toolTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textStrong,
  },
  toolText: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  tip: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
    backgroundColor: colors.cardAlt,
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.textStrong,
    marginBottom: 4,
  },
  tipText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
});
