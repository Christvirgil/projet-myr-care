import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Icon from '../components/Icon';
import ProfileButton from '../components/ProfileButton';
import { ScreenHeader, SectionTitle } from '../components/ui';
import SelectModal, { type SelectOption } from '../components/SelectModal';
import { colors, radius, spacing, typography } from '../theme';
import { HYDRATION_GLASS_ML, HYDRATION_GOAL_ML, MOODS } from '../data/content';
import { useHydration } from '../store';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Hydration'>;

const MOOD_OPTIONS: SelectOption[] = MOODS.map((m) => ({ id: m.id, label: m.label }));

export default function HydrationScreen({ navigation }: Props) {
  const { today, setToday } = useHydration();
  const [moodOpen, setMoodOpen] = useState(false);
  const moodLabel = MOODS.find((m) => m.id === today.mood)?.label ?? '';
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
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <ScreenHeader title="Hydratation du jour" onBack={() => navigation.goBack()}  right={<ProfileButton size={34} />} />

        <View style={styles.progressCard}>
          <View style={styles.glassRow}>
            {Array.from({ length: goalGlasses }, (_, i) => i).map((i) => (
              <View
                key={i}
                style={[styles.glass, i < today.glasses && styles.glassFilled]}
              >
                <Icon
                  name="water"
                  size={20}
                  color={i < today.glasses ? colors.white : colors.primarySoft}
                />
              </View>
            ))}
          </View>
          <Text style={styles.counter} numberOfLines={1}>
            {ml} ml / {HYDRATION_GOAL_ML} ml • {percent}%
          </Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${percent}%` }]} />
          </View>
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.minusButton} onPress={removeGlass} activeOpacity={0.8}>
              <Icon name="remove" size={24} color={colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.addButton} onPress={addGlass} activeOpacity={0.8}>
              <Icon name="add" size={18} color={colors.white} />
              <Text style={styles.addText} numberOfLines={1}>
                1 verre ({HYDRATION_GLASS_ML} ml)
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <SectionTitle icon="happy-outline">Humeur aujourd’hui</SectionTitle>
          <TouchableOpacity
            style={styles.moodSelector}
            onPress={() => setMoodOpen(true)}
            activeOpacity={0.7}
          >
            <Icon name="happy-outline" size={18} color={colors.goldDeep} />
            <Text style={styles.moodSelectorLabel} numberOfLines={1}>
              Humeur
            </Text>
            <Text
              style={[styles.moodSelectorValue, !moodLabel && styles.moodPlaceholder]}
              numberOfLines={1}
            >
              {moodLabel || 'Choisir'}
            </Text>
            <Icon name="chevron-down" size={16} color={colors.brownSoft} />
          </TouchableOpacity>
        </View>

        <View style={styles.tipCard}>
          <View style={styles.tipHeader}>
            <Icon name="bulb-outline" size={18} color={colors.gold} />
            <Text style={styles.tipTitle} numberOfLines={1}>
              Astuce
            </Text>
          </View>
          <Text style={styles.tipText}>
            Proposer à boire régulièrement, sans attendre que l’enfant ait soif. Un corps bien
            hydraté résiste mieux aux crises.
          </Text>
        </View>
      </ScrollView>

      <SelectModal
        visible={moodOpen}
        title="Humeur aujourd'hui"
        options={MOOD_OPTIONS}
        selected={today.mood ? [today.mood] : []}
        onClose={() => setMoodOpen(false)}
        onToggle={(id) => setToday({ ...today, mood: id })}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.m },
  progressCard: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.m,
  },
  glassRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  glass: {
    width: 36,
    height: 36,
    borderRadius: radius.m,
    backgroundColor: colors.primarySoftest,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.5,
  },
  glassFilled: { backgroundColor: colors.primary, opacity: 1 },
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
  addButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: radius.round,
    paddingVertical: spacing.m,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  addText: { color: colors.white, fontWeight: '800', fontSize: 16 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  moodSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    backgroundColor: colors.background,
    borderRadius: radius.m,
    paddingVertical: 12,
    paddingHorizontal: spacing.m,
  },
  moodSelectorLabel: { ...typography.small, fontWeight: '700' },
  moodSelectorValue: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '700',
    flex: 1,
    textAlign: 'right',
  },
  moodPlaceholder: { color: colors.brownSoft, fontWeight: '400' },
  tipCard: {
    backgroundColor: colors.goldSoft,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: 4,
  },
  tipHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.s },
  tipTitle: { ...typography.heading, fontSize: 16, flexShrink: 1 },
  tipText: { ...typography.body, lineHeight: 22 },
});
