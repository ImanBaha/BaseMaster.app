import React, { useCallback, useRef, useState } from 'react';
import { FlatList, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Header, IconButton, ProgressBar, Screen, SectionTitle, TAB_BAR_SPACE } from '../components/ui';
import { useApp } from '../lib/AppContext';
import { useLanguage } from '../lib/i18n';
import { useTheme, useThemedStyles } from '../lib/theme';
import { LESSONS } from '../lib/lessons';
import { XP } from '../lib/progress';

// Lesson pages: swipe left/right (the old screen used a vertical pager with no page
// numbers). Opening a page for the first time gives XP; tap a page to see it full screen.
const RATIO = 1587 / 2245; // the lesson images are landscape A4

export default function LearnScreen({ navigation }) {
  const { stats, markLessonRead } = useApp();
  const { t } = useLanguage();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const { width, height } = useWindowDimensions();
  const pageWidth = width - 32;
  const listRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(null);
  const [rotated, setRotated] = useState(true);

  useFocusEffect(useCallback(() => { markLessonRead(index); }, [index, markLessonRead]));

  const goTo = (next) => {
    const target = Math.max(0, Math.min(LESSONS.length - 1, next));
    listRef.current?.scrollToOffset({ offset: target * pageWidth, animated: true });
    setIndex(target);
  };

  const onScrollEnd = (event) => {
    const next = Math.round(event.nativeEvent.contentOffset.x / pageWidth);
    if (next !== index) setIndex(next);
  };

  const read = stats.lessonsRead.length;
  const lesson = LESSONS[index];

  return (
    <Screen>
      <Header
        title={t('Lessons')}
        subtitle={t('Number bases (KSSM Form 4, Chapter 1)')}
        right={<IconButton icon="grid-outline" label={t('Cheat sheet')} onPress={() => navigation.navigate('CheatSheet')} />}
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Card style={styles.progressCard}>
          <View style={styles.progressRow}>
            <Text style={styles.progressText}>{t('{read} of {total} pages read', { read, total: LESSONS.length })}</Text>
            <Text style={styles.progressXp}>+{XP.lesson} XP {t('per new page')}</Text>
          </View>
          <ProgressBar progress={read / LESSONS.length} />
        </Card>

        <FlatList
          ref={listRef}
          data={LESSONS}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(_, i) => String(i)}
          onMomentumScrollEnd={onScrollEnd}
          getItemLayout={(_, i) => ({ length: pageWidth, offset: pageWidth * i, index: i })}
          style={{ marginTop: 12 }}
          renderItem={({ item, index: i }) => (
            <Pressable onPress={() => setZoom(i)} style={{ width: pageWidth }}>
              <Image source={item.image} style={[styles.page, { width: pageWidth, height: pageWidth * RATIO }]} resizeMode="contain" />
              <View style={styles.zoomHint}>
                <Ionicons name="expand" size={14} color="#fff" />
              </View>
            </Pressable>
          )}
        />

        <View style={styles.dots}>
          {LESSONS.map((_, i) => (
            <TouchableOpacity key={i} onPress={() => goTo(i)} hitSlop={4}>
              <View style={[styles.dot, i === index && styles.dotActive, stats.lessonsRead.includes(i) && i !== index && styles.dotRead]} />
            </TouchableOpacity>
          ))}
        </View>

        <Card>
          <Text style={styles.pageNumber}>{t('Page {n} of {total}', { n: index + 1, total: LESSONS.length })}</Text>
          <Text style={styles.lessonTitle}>{t(lesson.title)}</Text>
          <Text style={styles.lessonText}>{t(lesson.summary)}</Text>
          <View style={styles.navRow}>
            <Button title={t('Back')} icon="chevron-back" variant="outline" style={{ flex: 1 }} onPress={() => goTo(index - 1)} disabled={index === 0} />
            {index < LESSONS.length - 1 ? (
              <Button title={t('Next')} icon="chevron-forward" style={{ flex: 1 }} onPress={() => goTo(index + 1)} />
            ) : (
              <Button title={t('Take a quiz')} icon="game-controller" style={{ flex: 1 }} onPress={() => navigation.navigate('Quiz')} />
            )}
          </View>
        </Card>

        <SectionTitle>{t('All pages')}</SectionTitle>
        {LESSONS.map((item, i) => {
          const done = stats.lessonsRead.includes(i);
          return (
            <TouchableOpacity key={i} style={[styles.row, i === index && { borderColor: colors.primary }]} onPress={() => goTo(i)}>
              <View style={[styles.rowNumber, done && { backgroundColor: colors.success }]}>
                {done ? <Ionicons name="checkmark" size={16} color="#fff" /> : <Text style={styles.rowNumberText}>{i + 1}</Text>}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{t(item.title)}</Text>
                <Text style={styles.rowText} numberOfLines={1}>{t(item.summary)}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Full screen page; turned sideways by default so the landscape page fills the phone */}
      <Modal visible={zoom !== null} animationType="fade" onRequestClose={() => setZoom(null)} statusBarTranslucent>
        <SafeAreaView style={styles.zoom}>
          <View style={styles.zoomBar}>
            <TouchableOpacity onPress={() => setRotated(value => !value)} style={styles.zoomButton}>
              <Ionicons name="phone-landscape-outline" size={22} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setZoom(null)} style={styles.zoomButton} accessibilityLabel={t('Close')}>
              <Ionicons name="close" size={26} color="#fff" />
            </TouchableOpacity>
          </View>
          <ScrollView
            contentContainerStyle={styles.zoomContent}
            maximumZoomScale={4}
            minimumZoomScale={1}
            centerContent
          >
            {zoom !== null && (
              <Image
                source={LESSONS[zoom].image}
                resizeMode="contain"
                style={rotated
                  ? { width: height * 0.82, height: width, transform: [{ rotate: '90deg' }] }
                  : { width, height: width * RATIO }}
              />
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </Screen>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  content: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: TAB_BAR_SPACE,
  },
  progressCard: {
    gap: 10,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textStrong,
  },
  progressXp: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
  },
  page: {
    borderRadius: 12,
    backgroundColor: colors.card,
  },
  zoomHint: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: 12,
    padding: 6,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginVertical: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.track,
  },
  dotActive: {
    width: 22,
    backgroundColor: colors.primary,
  },
  dotRead: {
    backgroundColor: colors.success,
  },
  pageNumber: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.primary,
    textTransform: 'uppercase',
  },
  lessonTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textStrong,
    marginTop: 4,
  },
  lessonText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    marginTop: 6,
  },
  navRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  rowNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowNumberText: {
    fontWeight: 'bold',
    color: colors.primary,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textStrong,
  },
  rowText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  zoom: {
    flex: 1,
    backgroundColor: '#000',
  },
  zoomBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    padding: 8,
  },
  zoomButton: {
    padding: 8,
  },
  zoomContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
