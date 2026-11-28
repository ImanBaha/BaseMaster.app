import React, { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Header, ProgressBar, Screen, SectionTitle, TAB_BAR_SPACE } from '../components/ui';
import { useApp } from '../lib/AppContext';
import { useLanguage } from '../lib/i18n';
import { useTheme, useThemedStyles } from '../lib/theme';
import { LEVELS, QUIZ_LENGTH, baseInfo, makeQuiz } from '../lib/bases';
import { XP } from '../lib/progress';

// Quiz: 10 multiple choice conversions at the chosen level, optional 20 second timer,
// a combo counter for answers in a row, XP at the end and a review of mistakes.
const TIME_LIMIT = 20;
const LEVEL_TEXT = {
  easy: 'Binary and decimal, numbers up to 31',
  medium: 'All four bases, numbers up to 255',
  hard: 'Mixed pairs, numbers up to 4095',
};
const LEVEL_COLORS = { easy: '#4CAF50', medium: '#FF9800', hard: '#9C27B0' };

export default function QuizScreen() {
  const { stats, recordQuiz } = useApp();
  const { t } = useLanguage();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [level, setLevel] = useState('easy');
  const [timed, setTimed] = useState(false);
  const [phase, setPhase] = useState('menu'); // menu | playing | done
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]); // picked option per question ('' = time ran out)
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [gained, setGained] = useState(0);
  const shake = useRef(new Animated.Value(0)).current;

  const question = questions[current];
  const picked = answers[current];
  const answered = picked !== undefined;
  const correctCount = answers.filter((answer, i) => answer === questions[i]?.answer).length;
  const name = (base) => t(baseInfo(base).name, { n: base });

  const start = () => {
    setQuestions(makeQuiz(level, QUIZ_LENGTH));
    setCurrent(0);
    setAnswers([]);
    setCombo(0);
    setBestCombo(0);
    setTimeLeft(TIME_LIMIT);
    setPhase('playing');
  };

  const answer = (option) => {
    if (answered) return;
    setAnswers(list => { const next = [...list]; next[current] = option; return next; });
    if (option === question.answer) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setBestCombo(best => Math.max(best, nextCombo));
    } else {
      setCombo(0);
      Animated.sequence([
        Animated.timing(shake, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shake, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shake, { toValue: 6, duration: 50, useNativeDriver: true }),
        Animated.timing(shake, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();
    }
  };

  const next = () => {
    if (current + 1 < questions.length) {
      setCurrent(current + 1);
      setTimeLeft(TIME_LIMIT);
      return;
    }
    const xp = recordQuiz({ level, levelXp: LEVELS[level].xp, correct: correctCount, total: questions.length });
    setGained(xp);
    setPhase('done');
  };

  // Countdown; running out of time counts as a wrong answer
  useEffect(() => {
    if (phase !== 'playing' || !timed || answered) return undefined;
    if (timeLeft <= 0) {
      answer('');
      return undefined;
    }
    const timer = setTimeout(() => setTimeLeft(value => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [phase, timed, answered, timeLeft]);

  // ---------- Menu ----------
  if (phase === 'menu') {
    return (
      <Screen>
        <Header title={t('Quiz')} subtitle={t('{n} questions per round', { n: QUIZ_LENGTH })} />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <SectionTitle>{t('Choose a level')}</SectionTitle>
          {Object.values(LEVELS).map(item => {
            const selected = level === item.id;
            return (
              <TouchableOpacity key={item.id} activeOpacity={0.85} onPress={() => setLevel(item.id)} style={[styles.level, selected && { borderColor: LEVEL_COLORS[item.id] }]}>
                <View style={[styles.levelIcon, { backgroundColor: LEVEL_COLORS[item.id] }]}>
                  <Ionicons name={item.icon} size={24} color="#fff" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.levelTitle}>{t(item.title)}</Text>
                  <Text style={styles.levelText}>{t(LEVEL_TEXT[item.id])}</Text>
                  <Text style={styles.levelMeta}>
                    {t('{xp} XP per correct answer', { xp: item.xp })} · {t('Best: {score}/{total}', { score: stats.bestScores[item.id] || 0, total: QUIZ_LENGTH })}
                  </Text>
                </View>
                <Ionicons name={selected ? 'radio-button-on' : 'radio-button-off'} size={22} color={selected ? LEVEL_COLORS[item.id] : colors.textFaint} />
              </TouchableOpacity>
            );
          })}

          <Card style={styles.timerCard}>
            <Ionicons name="timer-outline" size={24} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.levelTitle}>{t('Timed mode')}</Text>
              <Text style={styles.levelText}>{t('{n} seconds for each question', { n: TIME_LIMIT })}</Text>
            </View>
            <Switch value={timed} onValueChange={setTimed} trackColor={{ true: colors.primary, false: colors.track }} thumbColor="#fff" />
          </Card>

          <Card style={styles.statsCard}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.quizzes}</Text>
              <Text style={styles.statLabel}>{t('Quizzes')}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.answered ? Math.round((stats.correctAnswers / stats.answered) * 100) : 0}%</Text>
              <Text style={styles.statLabel}>{t('Accuracy')}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.perfectQuizzes}</Text>
              <Text style={styles.statLabel}>{t('Perfect')}</Text>
            </View>
          </Card>

          <Button title={t('Start quiz')} icon="play" onPress={start} style={{ marginTop: 16 }} />
        </ScrollView>
      </Screen>
    );
  }

  // ---------- Results ----------
  if (phase === 'done') {
    const total = questions.length;
    const perfect = correctCount === total;
    const mistakes = questions.map((item, i) => ({ ...item, picked: answers[i] })).filter(item => item.picked !== item.answer);
    const message = perfect ? 'Perfect! You are a BaseMaster!' : correctCount >= total * 0.7 ? 'Great job!' : correctCount >= total * 0.4 ? 'Good effort, keep practising!' : 'Keep going, read the lessons and try again!';
    return (
      <Screen>
        <Header title={t('Results')} subtitle={t(LEVELS[level].title)} />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Card style={styles.resultCard}>
            <Ionicons name={perfect ? 'trophy' : 'ribbon'} size={56} color={perfect ? '#FFC107' : colors.primary} />
            <Text style={styles.score}>{correctCount}/{total}</Text>
            <Text style={styles.resultMessage}>{t(message)}</Text>
            <View style={styles.resultRow}>
              <View style={styles.pill}><Text style={styles.pillText}>+{gained} XP</Text></View>
              <View style={styles.pill}><Text style={styles.pillText}>{t('Best combo: {n}', { n: bestCombo })}</Text></View>
            </View>
            {perfect && <Text style={styles.bonus}>{t('Includes a perfect score bonus!')}</Text>}
          </Card>

          {mistakes.length > 0 && (
            <>
              <SectionTitle>{t('Review your mistakes')}</SectionTitle>
              {mistakes.map((item, i) => (
                <Card key={i} style={styles.mistake}>
                  <Text style={styles.mistakeQ}>
                    {item.prompt}<Text style={styles.sub}>{item.from}</Text> → {name(item.to)}
                  </Text>
                  <Text style={styles.mistakeLine}>
                    {t('Your answer')}: <Text style={{ color: colors.danger, fontWeight: 'bold' }}>{item.picked || t('time ran out')}</Text>
                  </Text>
                  <Text style={styles.mistakeLine}>
                    {t('Correct answer')}: <Text style={{ color: colors.success, fontWeight: 'bold' }}>{item.answer}</Text>
                    <Text style={styles.decimal}>  (= {item.value}<Text style={styles.sub}>10</Text>)</Text>
                  </Text>
                </Card>
              ))}
            </>
          )}

          <View style={styles.doneButtons}>
            <Button title={t('Change level')} variant="outline" style={{ flex: 1 }} onPress={() => setPhase('menu')} />
            <Button title={t('Play again')} icon="refresh" style={{ flex: 1 }} onPress={start} />
          </View>
          {!perfect && stats.xp > 0 && (
            <Text style={styles.xpHint}>{t('A perfect round gives {n} bonus XP.', { n: XP.perfectBonus })}</Text>
          )}
        </ScrollView>
      </Screen>
    );
  }

  // ---------- Playing ----------
  const optionStyle = (option) => {
    if (!answered) return null;
    if (option === question.answer) return { backgroundColor: colors.successTint, borderColor: colors.success };
    if (option === picked) return { backgroundColor: colors.dangerTint, borderColor: colors.danger };
    return { opacity: 0.5 };
  };

  return (
    <Screen>
      <View style={styles.playTop}>
        <TouchableOpacity onPress={() => setPhase('menu')} style={styles.quit} accessibilityLabel={t('Quit quiz')}>
          <Ionicons name="close" size={24} color={colors.textStrong} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <ProgressBar progress={(current + (answered ? 1 : 0)) / questions.length} color={LEVEL_COLORS[level]} />
        </View>
        <Text style={styles.counter}>{current + 1}/{questions.length}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.infoRow}>
          <View style={styles.pill}><Text style={styles.pillText}>{t('Score: {n}', { n: correctCount })}</Text></View>
          {combo >= 2 && (
            <View style={[styles.pill, { backgroundColor: '#FF5722' }]}>
              <Ionicons name="flame" size={14} color="#fff" />
              <Text style={[styles.pillText, { color: '#fff' }]}>{t('{n} in a row!', { n: combo })}</Text>
            </View>
          )}
          {timed && (
            <View style={[styles.pill, timeLeft <= 5 && !answered && { backgroundColor: colors.dangerTint }]}>
              <Ionicons name="timer-outline" size={14} color={timeLeft <= 5 ? colors.danger : colors.primary} />
              <Text style={[styles.pillText, timeLeft <= 5 && { color: colors.danger }]}>{timeLeft}s</Text>
            </View>
          )}
        </View>

        <Animated.View style={{ transform: [{ translateX: shake }] }}>
          <Card style={styles.questionCard}>
            <Text style={styles.questionLabel}>
              {t('Convert from {from} to {to}', { from: name(question.from), to: name(question.to) })}
            </Text>
            <Text style={styles.prompt} adjustsFontSizeToFit numberOfLines={1}>
              {question.prompt}<Text style={styles.promptSub}>{question.from}</Text>
            </Text>
            <Text style={styles.equals}>= ?<Text style={styles.promptSubSmall}>{question.to}</Text></Text>
          </Card>
        </Animated.View>

        {question.options.map(option => (
          <TouchableOpacity key={option} activeOpacity={0.85} onPress={() => answer(option)} disabled={answered} style={[styles.option, optionStyle(option)]}>
            <Text style={styles.optionText}>{option}</Text>
            {answered && option === question.answer && <Ionicons name="checkmark-circle" size={22} color={colors.success} />}
            {answered && option === picked && option !== question.answer && <Ionicons name="close-circle" size={22} color={colors.danger} />}
          </TouchableOpacity>
        ))}

        {answered && (
          <>
            <Text style={[styles.feedback, { color: picked === question.answer ? colors.success : colors.danger }]}>
              {picked === question.answer ? t('Correct!') : picked === '' ? t("Time's up!") : t('Not quite.')}
              {'  '}
              <Text style={styles.feedbackNote}>
                {question.prompt}<Text style={styles.sub}>{question.from}</Text> = {question.value}<Text style={styles.sub}>10</Text> = {question.answer}<Text style={styles.sub}>{question.to}</Text>
              </Text>
            </Text>
            <Button title={current + 1 < questions.length ? t('Next question') : t('See results')} icon="arrow-forward" onPress={next} style={{ marginTop: 12 }} />
          </>
        )}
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
  level: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  levelIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textStrong,
  },
  levelText: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  levelMeta: {
    fontSize: 12,
    color: colors.primary,
    marginTop: 4,
    fontWeight: '600',
  },
  timerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
  },
  statsCard: {
    flexDirection: 'row',
    marginTop: 12,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textStrong,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textMuted,
  },
  playTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
  },
  quit: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counter: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.textStrong,
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.tint,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  pillText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.primary,
  },
  questionCard: {
    alignItems: 'center',
    paddingVertical: 24,
    marginBottom: 16,
  },
  questionLabel: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
  },
  prompt: {
    fontSize: 40,
    fontWeight: 'bold',
    color: colors.textStrong,
    fontFamily: colors.mono,
    marginTop: 10,
  },
  promptSub: {
    fontSize: 18,
    color: colors.primary,
  },
  promptSubSmall: {
    fontSize: 14,
    color: colors.primary,
  },
  equals: {
    fontSize: 20,
    color: colors.textMuted,
    fontWeight: 'bold',
    marginTop: 4,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingVertical: 16,
    paddingHorizontal: 18,
    marginBottom: 10,
  },
  optionText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    fontFamily: colors.mono,
  },
  feedback: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
  },
  feedbackNote: {
    fontSize: 14,
    fontWeight: 'normal',
    color: colors.text,
    fontFamily: colors.mono,
  },
  sub: {
    fontSize: 10,
    color: colors.primary,
  },
  resultCard: {
    alignItems: 'center',
    paddingVertical: 28,
  },
  score: {
    fontSize: 48,
    fontWeight: 'bold',
    color: colors.textStrong,
    marginTop: 8,
  },
  resultMessage: {
    fontSize: 16,
    color: colors.text,
    textAlign: 'center',
    marginTop: 4,
  },
  resultRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  bonus: {
    fontSize: 13,
    color: colors.success,
    marginTop: 10,
    fontWeight: '600',
  },
  mistake: {
    marginBottom: 8,
    gap: 4,
  },
  mistakeQ: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textStrong,
    fontFamily: colors.mono,
  },
  mistakeLine: {
    fontSize: 14,
    color: colors.text,
  },
  decimal: {
    color: colors.textMuted,
    fontFamily: colors.mono,
  },
  doneButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  xpHint: {
    fontSize: 12,
    color: colors.textFaint,
    textAlign: 'center',
    marginTop: 12,
  },
});
