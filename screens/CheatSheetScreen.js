import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Chip, Header, Screen } from '../components/ui';
import { useLanguage } from '../lib/i18n';
import { useTheme, useThemedStyles } from '../lib/theme';
import { toBase } from '../lib/bases';

// Quick reference table: 0-255 in decimal, binary, octal and hex, searchable.
// Extends the lesson's 0-16 table (PBS1) to a full byte.
const RANGES = [
  { label: '0-16', max: 16 },
  { label: '0-63', max: 63 },
  { label: '0-255', max: 255 },
];

export default function CheatSheetScreen() {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [max, setMax] = useState(16);
  const [search, setSearch] = useState('');

  const rows = useMemo(() => {
    const query = search.trim().toUpperCase();
    return Array.from({ length: max + 1 }, (_, n) => ({
      n,
      bin: toBase(n, 2).padStart(max > 63 ? 8 : max > 16 ? 6 : 5, '0'),
      oct: toBase(n, 8),
      hex: toBase(n, 16),
    })).filter(row => !query || [String(row.n), row.bin.replace(/^0+(?=.)/, ''), row.oct, row.hex].some(value => value === query));
  }, [max, search]);

  return (
    <Screen>
      <Header back title={t('Cheat sheet')} subtitle={t('The same number in every base')} />
      <View style={styles.controls}>
        <View style={styles.search}>
          <Ionicons name="search" size={18} color={colors.textFaint} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder={t('Find a value, e.g. 1010 or FF')}
            placeholderTextColor={colors.placeholder}
            autoCapitalize="characters"
            autoCorrect={false}
          />
        </View>
        <View style={styles.chips}>
          {RANGES.map(range => (
            <Chip key={range.max} label={range.label} selected={max === range.max} onPress={() => setMax(range.max)} />
          ))}
        </View>
      </View>
      <View style={[styles.row, styles.head]}>
        <Text style={[styles.cell, styles.headText]}>DEC</Text>
        <Text style={[styles.cell, styles.wide, styles.headText]}>BIN</Text>
        <Text style={[styles.cell, styles.headText]}>OCT</Text>
        <Text style={[styles.cell, styles.headText]}>HEX</Text>
      </View>
      <FlatList
        data={rows}
        keyExtractor={row => String(row.n)}
        contentContainerStyle={{ paddingBottom: 40 }}
        initialNumToRender={30}
        ListEmptyComponent={<Text style={styles.empty}>{t('No match in this range.')}</Text>}
        renderItem={({ item, index }) => (
          <View style={[styles.row, index % 2 === 1 && styles.rowAlt]}>
            <Text style={[styles.cell, styles.strong]}>{item.n}</Text>
            <Text style={[styles.cell, styles.wide]}>{item.bin}</Text>
            <Text style={styles.cell}>{item.oct}</Text>
            <Text style={[styles.cell, styles.hex]}>{item.hex}</Text>
          </View>
        )}
      />
    </Screen>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  controls: {
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 10,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.inputBackground,
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 15,
    color: colors.text,
  },
  chips: {
    flexDirection: 'row',
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    marginHorizontal: 16,
    paddingVertical: 9,
    backgroundColor: colors.card,
  },
  rowAlt: {
    backgroundColor: colors.cardAlt,
  },
  head: {
    backgroundColor: colors.primary,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  headText: {
    color: colors.onPrimary,
    fontWeight: 'bold',
  },
  cell: {
    flex: 1,
    textAlign: 'center',
    fontFamily: colors.mono,
    fontSize: 15,
    color: colors.text,
  },
  wide: {
    flex: 1.8,
  },
  strong: {
    fontWeight: 'bold',
    color: colors.textStrong,
  },
  hex: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  empty: {
    textAlign: 'center',
    color: colors.textMuted,
    marginTop: 24,
  },
});
