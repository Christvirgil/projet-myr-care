import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { colors, radius, spacing, typography } from '../theme';
import { APP_NAME, HYDRATION_GLASS_ML, HYDRATION_GOAL_ML } from '../data/content';
import { useHydration, useProfile } from '../store';
import type { TabsParamList } from '../navigation';

type Props = BottomTabScreenProps<TabsParamList, 'Accueil'>;

const QUICK_ACTIONS = [
  { id: 'crise', emoji: '📝', label: 'Noter une crise', tab: 'Journal' as const },
  { id: 'carnet', emoji: '📔', label: 'Carnet de santé', route: 'HealthBook' as const },
  { id: 'eau', emoji: '💧', label: 'Hydratation', route: 'Hydration' as const },
  { id: 'conseils', emoji: '🩺', label: 'Conseils Docteur', tab: 'Ressources' as const },
];

export default function HomeScreen({ navigation }: Props) {
  const [profile] = useProfile();
  const { today } = useHydration();
  const ml = today.glasses * HYDRATION_GLASS_ML;
  const percent = Math.min(100, Math.round((ml / HYDRATION_GOAL_ML) * 100));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <View style={styles.header}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoDrop}>💧</Text>
          </View>
          <View style={styles.headerText}>
            <Text style={styles.appName}>{APP_NAME}</Text>
            <Text style={styles.slogan}>Bonjour Maman Guerrière 💖</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarEmoji}>👧</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.childName}>
                {profile.name} • {profile.age}
              </Text>
              <Text style={styles.childMeta}>
                🩸 Groupe sanguin : {profile.bloodGroup} • Suivi : Stable
              </Text>
              <Text style={styles.childMetaGood}>✅ Dernière crise : il y a 12 jours</Text>
            </View>
          </View>
        </View>

        <View style={styles.grid}>
          {QUICK_ACTIONS.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={styles.actionCard}
              onPress={() =>
                action.tab
                  ? navigation.navigate(action.tab)
                  : action.route && navigation.getParent()?.navigate(action.route)
              }
              activeOpacity={0.8}
            >
              <Text style={styles.actionEmoji}>{action.emoji}</Text>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.reminderCard}
          onPress={() => navigation.getParent()?.navigate('Hydration')}
          activeOpacity={0.8}
        >
          <View style={styles.reminderHeader}>
            <Text style={styles.reminderTitle}>🔔 Rappel du jour</Text>
            <Text style={styles.reminderTime}>Hydratation</Text>
          </View>
          <Text style={styles.reminderText}>
            💧 {ml} ml / {HYDRATION_GOAL_ML} ml • {today.glasses}/
            {HYDRATION_GOAL_ML / HYDRATION_GLASS_ML} verres • {percent}%
          </Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${percent}%` }]} />
          </View>
        </TouchableOpacity>

        <View style={styles.card}>
          <Text style={styles.quote}>
            « Nous sommes avec vous à chaque étape 💖 »{'\n'}
            <Text style={styles.quoteSmall}>Une maladie, tous les continents, une seule famille</Text>
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.m },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.m },
  logoBadge: {
    width: 56,
    height: 56,
    borderRadius: radius.round,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.goldSoft,
  },
  logoDrop: { fontSize: 26 },
  headerText: { flex: 1 },
  appName: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1,
  },
  slogan: { ...typography.body, marginTop: 2 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    shadowColor: colors.primary,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.m },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoftest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: { fontSize: 32 },
  profileInfo: { flex: 1, gap: 4 },
  childName: { ...typography.heading, fontSize: 20 },
  childMeta: { ...typography.small },
  childMetaGood: { ...typography.small, color: colors.success, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.m },
  actionCard: {
    width: '47.5%',
    backgroundColor: colors.card,
    borderRadius: radius.l,
    paddingVertical: spacing.l,
    alignItems: 'center',
    gap: spacing.s,
    borderWidth: 1,
    borderColor: colors.primarySoftest,
  },
  actionEmoji: { fontSize: 30 },
  actionLabel: { ...typography.body, fontWeight: '600', textAlign: 'center' },
  reminderCard: {
    backgroundColor: colors.primarySoftest,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  reminderHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  reminderTitle: { ...typography.heading },
  reminderTime: { ...typography.small, color: colors.primary, fontWeight: '700' },
  reminderText: { ...typography.body },
  progressTrack: {
    height: 10,
    borderRadius: radius.round,
    backgroundColor: colors.white,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: radius.round },
  quote: { ...typography.body, fontStyle: 'italic', textAlign: 'center', lineHeight: 24 },
  quoteSmall: { ...typography.small, fontStyle: 'italic' },
});
