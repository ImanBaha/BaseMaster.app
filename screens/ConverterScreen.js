import React, { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Share, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { Button, Card, Chip, Header, IconButton, Screen, SectionTitle, TAB_BAR_SPACE } from '../components/ui';
import StepsCard from '../components/StepsCard';
import { useApp } from '../lib/AppContext';
import { useLanguage } from '../lib/i18n';
import { useTheme, useThemedStyles } from '../lib/theme';
import { MAIN_BASES, MAX_BASE, MIN_BASE, baseInfo, groupDigits, parse, toBase } from '../lib/bases';

// Live converter: type in any base 2-36 and every result updates as you type.
// Replaces the old Convert-button calculator, which showed "NaN" for invalid input.
const EXAMPLES = { 2: '101101', 8: '2001', 10: '2266', 16: '9F2' };

// skip: bases the stepper jumps over (the custom result row skips 2/8/10/16,
// which already have their own rows)
function BaseStepper({ value, onChange, skip = [] }) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const step = (direction) => {
    let next = value + direction;
    while (skip.includes(next)) next += direction;
    if (next >= MIN_BASE && next <= MAX_BASE) onChange(next);
  };
  return (
    <View style={styles.stepper}>
      <TouchableOpacity onPress={() => step(-1)} style={styles.stepperButton} hitSlop={6}>
        <Ionicons name="remove" size={18} color={colors.primary} />
      </TouchableOpacity>
      <Text style={styles.stepperValue}>{value}</Text>
      <TouchableOpacity onPress={() => step(1)} style={styles.stepperButton} hitSlop={6}>
        <Ionicons name="add" size={18} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );
}

export default function ConverterScreen({ navigation, route }) {
  const { saveConversion } = useApp();
  const { t } = useLanguage();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [input, setInput] = useState('');
  const [fromBase, setFromBase] = useState(10);
  const [otherFrom, setOtherFrom] = useState(false);
  const [customTo, setCustomTo] = useState(3);
  const [stepsBase, setStepsBase] = useState(null);
  const [message, setMessage] = useState(null);
  const [savedKey, setSavedKey] = useState(null);

  // Opened from History: load that conversion
  useEffect(() => {
    const params = route.params;
    if (params?.input !== undefined) {
      setInput(params.input);
      setFromBase(params.fromBase);
      setOtherFrom(!MAIN_BASES.some(item => item.base === params.fromBase));
      setStepsBase(null);
      navigation.setParams({ input: undefined, fromBase: undefined });
    }
  }, [route.params, navigation]);

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(null), 1800);
    return () => clearTimeout(timer);
  }, [message]);

  const parsed = useMemo(() => parse(input, fromBase), [input, fromBase]);
  const targets = useMemo(() => {
    const list = MAIN_BASES.map(item => item.base);
    if (!list.includes(customTo)) list.push(customTo);
    return list;
  }, [customTo]);
  const results = useMemo(() => {
    if (!parsed.ok) return null;
    const out = {};
    targets.forEach(base => { out[base] = toBase(parsed.value, base); });
    return out;
  }, [parsed, targets]);

  const baseName = (base) => t(baseInfo(base).name, { n: base });
  const conversionKey = `${fromBase}:${input}`;

  const pickFrom = (base) => {
    setOtherFrom(false);
    setFromBase(base);
    setStepsBase(null);
  };

  const copy = async (text) => {
    await Clipboard.setStringAsync(text);
    setMessage(t('Copied {value}', { value: text.length > 18 ? `${text.slice(0, 18)}...` : text }));
  };

  const paste = async () => {
    const text = await Clipboard.getStringAsync();
    if (text) setInput(text.trim().toUpperCase().slice(0, 80));
  };

  const save = () => {
    if (!results) return;
    saveConversion({ input: parsed.negative ? `-${parsed.digits}` : parsed.digits, fromBase, results });
    setSavedKey(conversionKey);
    setMessage(t('Saved to history'));
  };

  const share = () => {
    if (!results) return;
    const lines = targets.map(base => `${baseName(base)}: ${results[base]}`);
    Share.share({ message: `${input.toUpperCase()} (${t('base {n}', { n: fromBase })})\n${lines.join('\n')}\n\n${t('Converted with BaseMaster')}` }).catch(() => {});
  };

  // Digits allowed in the current base, shown under the input as a hint
  const allowed = fromBase <= 10 ? `0-${fromBase - 1}` : `0-9, A-${String.fromCharCode(54 + fromBase)}`;

  return (
    <Screen>
      <Header
        title={t('Converter')}
        subtitle={t('Type a number in any base from 2 to 36')}
        right={<IconButton icon="time-outline" label={t('History')} onPress={() => navigation.navigate('History')} />}
      />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Card>
            <Text style={styles.label}>{t('From')}</Text>
            <View style={styles.chips}>
              {MAIN_BASES.map(item => (
                <Chip key={item.base} label={`${item.short} (${item.base})`} selected={!otherFrom && fromBase === item.base} onPress={() => pickFrom(item.base)} />
              ))}
              <Chip label={t('Other')} icon="options" selected={otherFrom} onPress={() => { setOtherFrom(true); setFromBase(3); setStepsBase(null); }} />
            </View>
            {otherFrom && (
              <View style={styles.otherRow}>
                <Text style={styles.otherLabel}>{t('Input base')}</Text>
                <BaseStepper value={fromBase} onChange={(base) => { setFromBase(base); setStepsBase(null); }} />
              </View>
            )}

            <View style={[styles.inputRow, !parsed.ok && !parsed.empty && { borderColor: colors.danger }]}>
              <TextInput
                style={styles.input}
                value={input}
                onChangeText={(text) => setInput(text.toUpperCase().slice(0, 80))}
                placeholder={t('e.g. {example}', { example: EXAMPLES[fromBase] || '120' })}
                placeholderTextColor={colors.placeholder}
                autoCapitalize="characters"
                autoCorrect={false}
                keyboardType={fromBase <= 10 ? 'number-pad' : 'default'}
              />
              <Text style={styles.inputBase}>{fromBase}</Text>
              {input ? (
                <TouchableOpacity onPress={() => setInput('')} hitSlop={8} accessibilityLabel={t('Clear')}>
                  <Ionicons name="close-circle" size={22} color={colors.textFaint} />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity onPress={paste} hitSlop={8} accessibilityLabel={t('Paste')}>
                  <Ionicons name="clipboard-outline" size={22} color={colors.primary} />
                </TouchableOpacity>
              )}
            </View>
            {!parsed.ok && !parsed.empty ? (
              <Text style={styles.error}>
                {t(parsed.error, { digits: parsed.invalid?.join(', '), base: fromBase })}.
                {' '}{t('Allowed digits: {allowed}', { allowed })}
              </Text>
            ) : (
              <Text style={styles.hint}>{t('Allowed digits: {allowed}', { allowed })}</Text>
            )}
          </Card>

          <SectionTitle
            right={results && (
              <View style={styles.actions}>
                <IconButton icon="share-social-outline" label={t('Share')} onPress={share} />
                <IconButton icon={savedKey === conversionKey ? 'bookmark' : 'bookmark-outline'} label={t('Save')} onPress={save} />
              </View>
            )}
          >
            {t('Results')}
          </SectionTitle>

          {targets.map(base => {
            const value = results?.[base];
            const isCustom = !MAIN_BASES.some(item => item.base === base);
            const selected = stepsBase === base;
            return (
              <React.Fragment key={base}>
              <Card style={[styles.result, selected && { borderColor: colors.primary }]} onPress={results ? () => setStepsBase(selected ? null : base) : undefined}>
                <View style={styles.resultTop}>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{baseInfo(base).short}</Text>
                  </View>
                  <Text style={styles.resultName}>{baseName(base)}</Text>
                  {isCustom && <BaseStepper value={customTo} onChange={(next) => { setCustomTo(next); setStepsBase(null); }} skip={MAIN_BASES.map(item => item.base)} />}
                  {base === fromBase && <Text style={styles.inputTag}>{t('input')}</Text>}
                  {value !== undefined && (
                    <TouchableOpacity onPress={() => copy(value)} hitSlop={8} accessibilityLabel={t('Copy')}>
                      <Ionicons name="copy-outline" size={20} color={colors.primary} />
                    </TouchableOpacity>
                  )}
                </View>
                <Text style={[styles.resultValue, value === undefined && { color: colors.textFaint }]} selectable>
                  {value !== undefined ? groupDigits(value, base) : '-'}
                </Text>
                {value !== undefined && base !== fromBase && (
                  <Text style={styles.stepsLink}>
                    <Ionicons name={selected ? 'chevron-up' : 'school-outline'} size={13} /> {selected ? t('Hide working') : t('Show working')}
                  </Text>
                )}
              </Card>
              {/* The working opens right under the result it explains */}
              {results && selected && base !== fromBase && (
                <StepsCard input={input} fromBase={fromBase} toBase={base} />
              )}
              </React.Fragment>
            );
          })}

          {!input && (
            <Button
              title={t('Try an example')}
              icon="sparkles-outline"
              variant="outline"
              style={{ marginTop: 8 }}
              onPress={() => setInput(EXAMPLES[fromBase] || toBase(120, fromBase))}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
      {message && (
        <View style={styles.toast} pointerEvents="none">
          <Ionicons name="checkmark-circle" size={18} color="#fff" />
          <Text style={styles.toastText}>{message}</Text>
        </View>
      )}
    </Screen>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  content: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: TAB_BAR_SPACE + 20,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    marginBottom: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  otherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  otherLabel: {
    fontSize: 14,
    color: colors.text,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.tint,
    borderRadius: 16,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  stepperButton: {
    padding: 4,
  },
  stepperValue: {
    minWidth: 24,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.textStrong,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: colors.inputBackground,
  },
  input: {
    flex: 1,
    height: 54,
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.textStrong,
    fontFamily: colors.mono,
  },
  inputBase: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.primary,
    alignSelf: 'flex-end',
    marginBottom: 12,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
    marginTop: 8,
  },
  hint: {
    color: colors.textFaint,
    fontSize: 12,
    marginTop: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  result: {
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  resultTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  badge: {
    backgroundColor: colors.tint,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.primary,
  },
  resultName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.textMuted,
  },
  inputTag: {
    fontSize: 11,
    color: colors.textFaint,
    fontStyle: 'italic',
  },
  resultValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.textStrong,
    fontFamily: colors.mono,
    marginTop: 8,
  },
  stepsLink: {
    fontSize: 12,
    color: colors.primary,
    marginTop: 6,
    fontWeight: '600',
  },
  toast: {
    position: 'absolute',
    bottom: TAB_BAR_SPACE,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(25,25,25,0.9)',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  toastText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
