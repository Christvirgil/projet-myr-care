import React from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '../components/Icon';
import ProfileButton from '../components/ProfileButton';
import { colors, gradients, radius, spacing, typography } from '../theme';
import { CRISIS_STEPS, EMERGENCY_NUMBERS } from '../data/content';

const STEP_ICONS = ['water-outline', 'thermometer-outline', 'call-outline'] as const;

export default function AlertScreen() {
  const call = (number: string) => Linking.openURL(`tel:${number.replace(/\s/g, '')}`);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <LinearGradient colors={[...gradients.dangerButton]} style={styles.hero}>
          <View style={styles.heroProfile}>
            <ProfileButton size={36} />
          </View>
          <View style={styles.heroIcon}>
            <Icon name="warning" size={30} color={colors.danger} />
          </View>
          <Text style={styles.heroTitle}>Alerte crise</Text>
          <Text style={styles.heroSub}>Restez calme. Suivez les étapes une par une.</Text>
        </LinearGradient>

        <View style={styles.stepsCard}>
          {CRISIS_STEPS.map((step, index) => (
            <View key={step.title} style={[styles.stepRow, index > 0 && styles.stepDivider]}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepNumber}>{index + 1}</Text>
              </View>
              <View style={styles.stepInfo}>
                <View style={styles.stepTitleRow}>
                  <Icon
                    name={STEP_ICONS[index] ?? 'medical-outline'}
                    size={18}
                    color={colors.danger}
                  />
                  <Text style={styles.stepTitle} numberOfLines={2}>
                    {step.title}
                  </Text>
                </View>
                <Text style={styles.stepText}>{step.text}</Text>
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.emergencyTitle}>Numéros d’urgence</Text>
        <View style={styles.emergencyCard}>
          {EMERGENCY_NUMBERS.map((item, index) => (
            <TouchableOpacity
              key={item.number}
              style={[styles.emergencyRow, index > 0 && styles.emergencyDivider]}
              onPress={() => call(item.number)}
              activeOpacity={0.7}
            >
              <View style={styles.emergencyIcon}>
                <Icon name="call" size={16} color={colors.danger} />
              </View>
              <Text style={styles.emergencyLabel} numberOfLines={1}>
                {item.label}
              </Text>
              <Text style={styles.emergencyNumber} numberOfLines={1}>
                {item.number}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.footer}>
          <Icon name="heart" size={14} color={colors.primary} />
          <Text style={styles.footerText} numberOfLines={2}>
            Appui disponible 24h/24 — Restez près de votre enfant
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.m },
  hero: {
    borderRadius: radius.l,
    padding: spacing.l,
    paddingTop: spacing.xl,
    alignItems: 'center',
    gap: 6,
  },
  heroProfile: { position: 'absolute', top: spacing.m, right: spacing.m },
  heroIcon: {
    width: 60,
    height: 60,
    borderRadius: radius.round,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  heroTitle: { fontSize: 26, fontWeight: '800', color: colors.white },
  heroSub: { fontSize: 14, color: colors.white, opacity: 0.95, textAlign: 'center' },
  stepsCard: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
  },
  stepRow: { flexDirection: 'row', gap: spacing.m, paddingVertical: spacing.s },
  stepDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.primarySoftest,
  },
  stepBadge: {
    width: 30,
    height: 30,
    borderRadius: radius.round,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepNumber: { color: colors.white, fontWeight: '800', fontSize: 14 },
  stepInfo: { flex: 1, flexShrink: 1, gap: 4 },
  stepTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stepTitle: { ...typography.heading, fontSize: 16, flexShrink: 1 },
  stepText: { ...typography.body },
  emergencyTitle: { ...typography.heading, fontSize: 18, marginTop: spacing.xs },
  emergencyCard: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.s,
    borderWidth: 1.5,
    borderColor: colors.danger,
  },
  emergencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    paddingVertical: spacing.s,
    paddingHorizontal: spacing.xs,
  },
  emergencyDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.primarySoftest,
  },
  emergencyIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoftest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emergencyLabel: { ...typography.body, fontWeight: '600', flex: 1, flexShrink: 1 },
  emergencyNumber: { fontSize: 17, fontWeight: '800', color: colors.danger, flexShrink: 0 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: spacing.s,
  },
  footerText: { ...typography.small, color: colors.brownSoft, flexShrink: 1 },
});
