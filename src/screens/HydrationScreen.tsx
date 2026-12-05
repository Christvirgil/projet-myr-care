import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, spacing, typography } from '../theme';
import { HYDRATION_GLASS_ML, HYDRATION_GOAL_ML, MOODS } from '../data/content';
import { useHydration } from '../store';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Hydration'>;

export default function HydrationScreen({ navigation }: Props) {
  const { today, setToday } = useHydration();
  const ml = today.glasses * HYDRATION_GLASS_ML;
  const goalGlasses = HYDRATION_GOAL_ML / HYDRATION_GLASS_ML;
  const percent = Math.min(100, Math.round((ml / HYDRATION_GOAL_ML) * 100));

  const addGlass = () => {
    const glasses = Math.min(goalGlasses, today.glasses + 1);
    setToday({ ...today, glasses });
  };

  const removeGlass = () => {
    const glasses = Math.max(0, today.glasses - 1);
    setToday({ ...today, glasses });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>← Retour</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>💧 Hydratation du jour</Text>

        <View style={styles.progressCard}>
          <View style={styles.glassRow}>
            {Array.from({ length: goalGlasses }, (_, i) => i).map((i) => (
              <Text key={i} style={[styles.glass, i < today.glasses && styles.glassFilled]}>
                {i < today.glasses ? '🥛' : '🥃'}
              </Text>
            ))}
          </View>
          <Text style={styles.counter}>
            {ml} ml / {HYDRATION_GOAL_ML} ml • {percent}%
          </Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${percent}%` }]} />
          </View>
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.minusButton} onPress={removeGlass} activeOpacity={0.8}>
              <Text style={styles.minusText}>−</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.addButton} onPress={addGlass} activeOpacity={0.8}>
              <Text style={styles.addText}>+ 1 verre ({HYDRATION_GLASS_ML} ml)</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Humeur aujourd’hui</Text>
          <View style={styles.moodRow}>
            {MOODS.map((m) => (
              <TouchableOpacity
                key={m.id}
                style={[styles.moodButton, today.mood === m.id && styles.moodButtonActive]}
                onPress={() => setToday({ ...today, mood: m.id })}
              >
                <Text style={styles.moodEmoji}>{m.emoji}</Text>
                <Text style={styles.moodLabel}>{m.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.tipCard}>
          <Text style={styles.tipTitle}>💡 Astuce</Text>
          <Text style={styles.tipText}>
            Proposer à boire régulièrement, sans attendre que l’enfant ait soif. Un corps bien
            hydraté résiste mieux aux crises.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.m },
  headerRow: { flexDirection: 'row' },
  back: { paddingVertical: spacing.xs, paddingRight: spacing.m },
  backText: { ...typography.body, color: colors.primary, fontWeight: '700' },
  title: { fontSize: 24, fontWeight: '800', color: colors.brown },
  progressCard: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.m,
  },
  glassRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  glass: { fontSize: 28, opacity: 0.35 },
  glassFilled: { opacity: 1 },
  counter: { fontSize: 20, fontWeight: '800', color: colors.primary, textAlign: 'center' },
  track: {
    height: 12,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoftest,
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: colors.primary },
  buttonRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.m },
  minusButton: {
    width: 44,
    height: 44,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoftest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  minusText: { fontSize: 24, fontWeight: '800', color: colors.primary },
  addButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: radius.round,
    paddingVertical: spacing.m,
    alignItems: 'center',
  },
  addText: { color: colors.white, fontWeight: '800', fontSize: 16 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  sectionTitle: { ...typography.heading },
  moodRow: { flexDirection: 'row', gap: spacing.s },
  moodButton: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.m,
    paddingVertical: spacing.s,
    alignItems: 'center',
    gap: 2,
  },
  moodButtonActive: {
    backgroundColor: colors.primarySoftest,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  moodEmoji: { fontSize: 24 },
  moodLabel: { ...typography.small },
  tipCard: {
    backgroundColor: colors.goldSoft,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: 4,
  },
  tipTitle: { ...typography.heading, fontSize: 16 },
  tipText: { ...typography.body, lineHeight: 22 },
});
