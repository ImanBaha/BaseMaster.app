import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Constants from 'expo-constants';
import { Ionicons } from '@expo/vector-icons';
import { Card, Chip, Header, ProgressBar, Screen, SectionTitle, TAB_BAR_SPACE } from '../components/ui';
import { useApp } from '../lib/AppContext';
import { LANGUAGES, useLanguage } from '../lib/i18n';
import { useTheme, useThemedStyles } from '../lib/theme';
import { checkForAppUpdate, runningUpdate } from '../lib/updates';
import { BADGES, computeStreaks, getRank, isEarned } from '../lib/progress';

// Profile and settings: name, rank, theme, language, music, updates and data reset.
const THEMES = [
  { mode: 'system', label: 'System', icon: 'phone-portrait-outline' },
  { mode: 'light', label: 'Light', icon: 'sunny-outline' },
  { mode: 'dark', label: 'Dark', icon: 'moon-outline' },
];

function Row({ icon, title, subtitle, right, onPress, danger }) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const Wrapper = onPress ? TouchableOpacity : View;
  return (
    <Wrapper style={styles.row} onPress={onPress}>
      <View style={[styles.rowIcon, danger && { backgroundColor: colors.dangerTint }]}>
        <Ionicons name={icon} size={18} color={danger ? colors.danger : colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowTitle, danger && { color: colors.danger }]}>{title}</Text>
        {!!subtitle && <Text style={styles.rowSubtitle}>{subtitle}</Text>}
      </View>
      {right ?? (onPress && <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />)}
    </Wrapper>
  );
}

export default function ProfileScreen({ navigation }) {
  const { profile, stats, history, settings, setName, setSetting, resetProgress, signOut } = useApp();
  const { t, language, setLanguage } = useLanguage();
  const { colors, mode, setMode } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [editing, setEditing] = useState(false);
  const [name, setNameText] = useState(profile?.name || '');
  const rank = getRank(stats.xp);
  const streak = computeStreaks(stats.activeDays);
  const earned = BADGES.filter(badge => isEarned(badge, stats)).length;

  const saveName = () => {
    if (name.trim().length >= 2) setName(name);
    else setNameText(profile?.name || '');
    setEditing(false);
  };

  const confirmReset = () => {
    Alert.alert(
      t('Reset progress?'),
      t('Your XP, badges, quiz scores and history will be deleted. This cannot be undone.'),
      [
        { text: t('Cancel'), style: 'cancel' },
        { text: t('Reset'), style: 'destructive', onPress: resetProgress },
      ],
    );
  };

  const confirmSignOut = () => {
    Alert.alert(
      t('Start over?'),
      t('This removes your name and all progress from this phone and goes back to the welcome screen.'),
      [
        { text: t('Cancel'), style: 'cancel' },
        { text: t('Start over'), style: 'destructive', onPress: signOut },
      ],
    );
  };

  return (
    <Screen>
      <Header title={t('Profile')} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Card style={styles.profileCard}>
          <View style={[styles.avatar, { borderColor: rank.color }]}>
            <Text style={styles.avatarText}>{(profile?.name || '?').charAt(0).toUpperCase()}</Text>
          </View>
          {editing ? (
            <View style={styles.editRow}>
              <TextInput
                style={styles.nameInput}
                value={name}
                onChangeText={setNameText}
                autoFocus
                maxLength={30}
                onSubmitEditing={saveName}
                returnKeyType="done"
              />
              <TouchableOpacity onPress={saveName} hitSlop={8}>
                <Ionicons name="checkmark-circle" size={30} color={colors.success} />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.nameRow} onPress={() => setEditing(true)}>
              <Text style={styles.name}>{profile?.name}</Text>
              <Ionicons name="pencil" size={16} color={colors.textFaint} />
            </TouchableOpacity>
          )}
          <View style={[styles.rankPill, { backgroundColor: rank.color }]}>
            <Ionicons name={rank.icon} size={14} color="#fff" />
            <Text style={styles.rankText}>{t(rank.name)} · {stats.xp} XP</Text>
          </View>
          <View style={{ alignSelf: 'stretch', marginTop: 14 }}>
            <ProgressBar progress={rank.progress} color={rank.color} />
            <Text style={styles.rankHint}>
              {rank.next ? t('{n} XP to {rank}', { n: rank.xpToNext, rank: t(rank.next.name) }) : t('Top rank reached!')}
            </Text>
          </View>
          <View style={styles.statsRow}>
            {[
              { value: stats.conversions, label: 'Conversions' },
              { value: stats.quizzes, label: 'Quizzes' },
              { value: streak.best, label: 'Best streak' },
              { value: `${earned}/${BADGES.length}`, label: 'Badges' },
            ].map(item => (
              <View key={item.label} style={styles.stat}>
                <Text style={styles.statValue}>{item.value}</Text>
                <Text style={styles.statLabel}>{t(item.label)}</Text>
              </View>
            ))}
          </View>
        </Card>

        <Card style={styles.group}>
          <Row icon="trophy-outline" title={t('Achievements')} subtitle={t('{n} of {total} badges', { n: earned, total: BADGES.length })} onPress={() => navigation.navigate('Achievements')} />
          <Row icon="time-outline" title={t('History')} subtitle={t('{n} saved conversions', { n: history.length })} onPress={() => navigation.navigate('History')} />
          <Row icon="grid-outline" title={t('Cheat sheet')} subtitle={t('0 to 255 in every base')} onPress={() => navigation.navigate('CheatSheet')} />
        </Card>

        <SectionTitle>{t('Appearance')}</SectionTitle>
        <View style={styles.chips}>
          {THEMES.map(item => (
            <Chip key={item.mode} label={t(item.label)} icon={item.icon} selected={mode === item.mode} onPress={() => setMode(item.mode)} style={{ flex: 1, justifyContent: 'center' }} />
          ))}
        </View>

        <SectionTitle>{t('Language')}</SectionTitle>
        <View style={styles.chips}>
          {Object.entries(LANGUAGES).map(([code, label]) => (
            <Chip key={code} label={label} selected={language === code} onPress={() => setLanguage(code)} style={{ flex: 1, justifyContent: 'center' }} />
          ))}
        </View>

        <SectionTitle>{t('Sound')}</SectionTitle>
        <Card style={styles.group}>
          <Row
            icon="musical-notes-outline"
            title={t('Background music')}
            subtitle={t('The BaseMaster theme song')}
            right={<Switch value={!!settings.music} onValueChange={value => setSetting('music', value)} trackColor={{ true: colors.primary, false: colors.track }} thumbColor="#fff" />}
          />
        </Card>

        <SectionTitle>{t('App')}</SectionTitle>
        <Card style={styles.group}>
          <Row icon="cloud-download-outline" title={t('Check for updates')} subtitle={`${t('Version')} ${Constants.expoConfig?.version || '2.0.0'} (${runningUpdate()})`} onPress={() => checkForAppUpdate({ manual: true })} />
          <Row icon="refresh-outline" title={t('Reset progress')} onPress={confirmReset} danger />
          <Row icon="log-out-outline" title={t('Start over')} subtitle={t('Remove your name and data from this phone')} onPress={confirmSignOut} danger />
        </Card>

        <Text style={styles.footer}>BaseMaster © {new Date().getFullYear()} Iman Baha</Text>
      </ScrollView>
    </Screen>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  content: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: TAB_BAR_SPACE,
  },
  profileCard: {
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 34,
    fontWeight: 'bold',
    color: colors.onPrimary,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.textStrong,
  },
  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  nameInput: {
    minWidth: 180,
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textStrong,
    paddingVertical: 4,
    textAlign: 'center',
  },
  rankPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: 8,
  },
  rankText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  rankHint: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 6,
  },
  statsRow: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.divider,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textStrong,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'center',
  },
  group: {
    paddingVertical: 4,
    marginTop: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textStrong,
  },
  rowSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 1,
  },
  chips: {
    flexDirection: 'row',
    gap: 8,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.textFaint,
    marginTop: 24,
  },
});
