import React, { useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Chip, EmptyState, Header, IconButton, Screen } from '../components/ui';
import { useApp } from '../lib/AppContext';
import { useLanguage } from '../lib/i18n';
import { useTheme, useThemedStyles } from '../lib/theme';
import { MAIN_BASES, baseInfo, groupDigits } from '../lib/bases';

// Saved conversions. Tap one to open it in the converter; star to keep it when clearing.
export default function HistoryScreen({ navigation }) {
  const { history, toggleFavourite, removeConversion, clearHistory } = useApp();
  const { t } = useLanguage();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [starredOnly, setStarredOnly] = useState(false);
  const items = useMemo(() => (starredOnly ? history.filter(item => item.favourite) : history), [history, starredOnly]);

  const confirmClear = () => {
    Alert.alert(t('Clear history?'), t('Starred conversions are kept.'), [
      { text: t('Cancel'), style: 'cancel' },
      { text: t('Clear'), style: 'destructive', onPress: clearHistory },
    ]);
  };

  const open = (item) => {
    navigation.navigate('Main', { screen: 'Convert', params: { input: item.input, fromBase: item.fromBase } });
  };

  const when = (iso) => new Date(iso).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  return (
    <Screen>
      <Header
        back
        title={t('History')}
        subtitle={t('{n} saved conversions', { n: history.length })}
        right={history.length > 0 && <IconButton icon="trash-outline" label={t('Clear')} color={colors.danger} onPress={confirmClear} />}
      />
      {history.length > 0 && (
        <View style={styles.filters}>
          <Chip label={t('All')} selected={!starredOnly} onPress={() => setStarredOnly(false)} />
          <Chip label={t('Starred')} icon="star" selected={starredOnly} onPress={() => setStarredOnly(true)} />
        </View>
      )}
      <FlatList
        data={items}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon={starredOnly ? 'star-outline' : 'time-outline'}
            title={starredOnly ? t('No starred conversions') : t('No saved conversions yet')}
            text={t('Tap the bookmark on the converter to save a result here.')}
            action={<Button title={t('Open converter')} icon="swap-horizontal" onPress={() => navigation.navigate('Main', { screen: 'Convert' })} />}
          />
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.item} activeOpacity={0.85} onPress={() => open(item)} onLongPress={() => removeConversion(item.id)}>
            <View style={styles.itemTop}>
              <Text style={styles.input} numberOfLines={1}>
                {item.input}<Text style={styles.sub}>{item.fromBase}</Text>
              </Text>
              <TouchableOpacity onPress={() => toggleFavourite(item.id)} hitSlop={8} accessibilityLabel={t('Star')}>
                <Ionicons name={item.favourite ? 'star' : 'star-outline'} size={20} color={item.favourite ? colors.warning : colors.textFaint} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => removeConversion(item.id)} hitSlop={8} accessibilityLabel={t('Delete')}>
                <Ionicons name="close" size={20} color={colors.textFaint} />
              </TouchableOpacity>
            </View>
            {MAIN_BASES.filter(base => base.base !== item.fromBase && item.results?.[base.base] !== undefined).map(base => (
              <View key={base.base} style={styles.resultRow}>
                <Text style={styles.resultLabel}>{baseInfo(base.base).short}</Text>
                <Text style={styles.resultValue} numberOfLines={1}>{groupDigits(item.results[base.base], base.base)}</Text>
              </View>
            ))}
            <Text style={styles.date}>{when(item.date)}</Text>
          </TouchableOpacity>
        )}
      />
    </Screen>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  filters: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  list: {
    padding: 16,
    paddingTop: 4,
    paddingBottom: 40,
    flexGrow: 1,
  },
  item: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },
  itemTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 6,
  },
  input: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textStrong,
    fontFamily: colors.mono,
  },
  sub: {
    fontSize: 12,
    color: colors.primary,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 2,
  },
  resultLabel: {
    width: 36,
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.primary,
  },
  resultValue: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    fontFamily: colors.mono,
  },
  date: {
    fontSize: 11,
    color: colors.textFaint,
    marginTop: 6,
  },
});
