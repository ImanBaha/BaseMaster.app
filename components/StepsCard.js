import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from './ui';
import { useLanguage } from '../lib/i18n';
import { useTheme, useThemedStyles } from '../lib/theme';
import { baseInfo, divisionSteps, groupingSteps, parse, placeValueSteps } from '../lib/bases';

// Shows the working for one conversion, the same methods as the lesson pages:
//  - binary <-> octal/hex: group the bits (Contoh 1.3 / 1.11)
//  - otherwise: place values to decimal (Jadual 1.1), then divide by the new base (Contoh 1.1)
export default function StepsCard({ input, fromBase, toBase }) {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const parsed = parse(input, fromBase);
  if (!parsed.ok) return null;

  const name = (base) => t(baseInfo(base).name, { n: base });
  const grouping = groupingSteps(input, fromBase, toBase);
  const places = fromBase !== 10 ? placeValueSteps(input, fromBase) : null;
  const division = toBase !== 10 ? divisionSteps(parsed.value, toBase) : null;
  const tooLong = (fromBase !== 10 && !places) || (toBase !== 10 && !division);
  const Sub = ({ children }) => <Text style={styles.sub}>{children}</Text>;

  return (
    <Card style={styles.card}>
      <View style={styles.titleRow}>
        <Ionicons name="school" size={20} color={colors.primary} />
        <Text style={styles.title}>{t('Working: {from} to {to}', { from: name(fromBase), to: name(toBase) })}</Text>
      </View>

      {grouping ? (
        <>
          <Text style={styles.explain}>
            {grouping.direction === 'toBinary'
              ? t('Each {from} digit becomes {n} binary digits. Write them side by side.', { from: name(fromBase), n: grouping.size })
              : t('Split the bits into groups of {n} from the right, then change each group into one {to} digit.', { n: grouping.size, to: name(toBase) })}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.groups}>
              {grouping.groups.map((group, i) => (
                <View key={i} style={styles.group}>
                  <Text style={[styles.groupTop, grouping.direction === 'toBinary' && styles.groupBig]}>
                    {grouping.direction === 'toBinary' ? group.digit : group.bits}
                  </Text>
                  <Ionicons name="arrow-down" size={14} color={colors.textFaint} />
                  <Text style={[styles.groupBottom, grouping.direction === 'fromBinary' && styles.groupBig]}>
                    {grouping.direction === 'toBinary' ? group.bits : group.digit}
                  </Text>
                </View>
              ))}
            </View>
          </ScrollView>
          <Text style={styles.answer}>
            {parsed.digits}<Sub>{fromBase}</Sub> = {grouping.result}<Sub>{toBase}</Sub>
          </Text>
        </>
      ) : tooLong ? (
        <Text style={styles.explain}>{t('This number is too long to show every step. Try a shorter number.')}</Text>
      ) : (
        <>
          {places && (
            <>
              <Text style={styles.step}>{t('Step {n}', { n: 1 })}</Text>
              <Text style={styles.explain}>
                {t('Multiply each digit by its place value (a power of {base}) and add the results.', { base: fromBase })}
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View>
                  <View style={styles.tableRow}>
                    {places.rows.map((row, i) => (
                      <Text key={i} style={[styles.cell, styles.headCell]}>{fromBase}<Text style={styles.sup}>{row.power}</Text></Text>
                    ))}
                  </View>
                  <View style={styles.tableRow}>
                    {places.rows.map((row, i) => <Text key={i} style={styles.cell}>{row.place}</Text>)}
                  </View>
                  <View style={styles.tableRow}>
                    {places.rows.map((row, i) => <Text key={i} style={[styles.cell, styles.strong]}>{row.value} × {row.place}</Text>)}
                  </View>
                  <View style={styles.tableRow}>
                    {places.rows.map((row, i) => <Text key={i} style={[styles.cell, styles.accent]}>= {row.term}</Text>)}
                  </View>
                </View>
              </ScrollView>
              <Text style={styles.sum}>
                {places.rows.map(row => row.term).join(' + ')} = {places.total}<Sub>10</Sub>
              </Text>
            </>
          )}

          {division && (
            <>
              <Text style={styles.step}>{t('Step {n}', { n: places ? 2 : 1 })}</Text>
              <Text style={styles.explain}>
                {t('Divide by {base} again and again. Read the remainders from the bottom up.', { base: toBase })}
              </Text>
              {division.rows.map((row, i) => (
                <View key={i} style={styles.divRow}>
                  <Text style={styles.divText}>{row.dividend} ÷ {toBase} = {row.quotient}</Text>
                  <Text style={styles.divLabel}>{t('remainder')}</Text>
                  <View style={styles.remainder}>
                    <Text style={styles.remainderText}>{row.digit}</Text>
                  </View>
                </View>
              ))}
              <View style={styles.readUp}>
                <Ionicons name="arrow-up" size={14} color={colors.primary} />
                <Text style={styles.readUpText}>{t('Read upwards')}</Text>
              </View>
            </>
          )}

          <Text style={styles.answer}>
            {parsed.negative ? '-' : ''}{parsed.digits}<Sub>{fromBase}</Sub> = {division ? division.result : places?.total}<Sub>{toBase}</Sub>
          </Text>
        </>
      )}
    </Card>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  card: {
    marginTop: 4,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textStrong,
  },
  step: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.primary,
    textTransform: 'uppercase',
    marginTop: 10,
  },
  explain: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    marginVertical: 6,
  },
  groups: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 6,
  },
  group: {
    alignItems: 'center',
    backgroundColor: colors.tint,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    gap: 2,
  },
  groupTop: {
    fontFamily: colors.mono,
    fontSize: 15,
    color: colors.textStrong,
  },
  groupBottom: {
    fontFamily: colors.mono,
    fontSize: 15,
    color: colors.primary,
    fontWeight: 'bold',
  },
  groupBig: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  tableRow: {
    flexDirection: 'row',
  },
  cell: {
    minWidth: 76,
    paddingVertical: 6,
    paddingHorizontal: 6,
    textAlign: 'center',
    fontFamily: colors.mono,
    fontSize: 13,
    color: colors.text,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  headCell: {
    backgroundColor: colors.primary,
    color: colors.onPrimary,
    fontWeight: 'bold',
  },
  sup: {
    fontSize: 10,
    lineHeight: 12,
  },
  strong: {
    fontWeight: 'bold',
    color: colors.textStrong,
  },
  accent: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  sum: {
    fontFamily: colors.mono,
    fontSize: 14,
    color: colors.textStrong,
    marginTop: 8,
  },
  divRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
  },
  divText: {
    flex: 1,
    fontFamily: colors.mono,
    fontSize: 14,
    color: colors.text,
  },
  divLabel: {
    fontSize: 12,
    color: colors.textMuted,
  },
  remainder: {
    minWidth: 30,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  remainderText: {
    color: colors.onPrimary,
    fontWeight: 'bold',
    fontFamily: colors.mono,
  },
  readUp: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 4,
  },
  readUpText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
  },
  answer: {
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: colors.mono,
    color: colors.textStrong,
    marginTop: 12,
    textAlign: 'center',
  },
  sub: {
    fontSize: 11,
    color: colors.primary,
  },
});
