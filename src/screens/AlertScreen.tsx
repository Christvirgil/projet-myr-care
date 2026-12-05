import React from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, spacing, typography } from '../theme';
import { CRISIS_STEPS, EMERGENCY_NUMBERS } from '../data/content';

export default function AlertScreen() {
  const call = (number: string) => Linking.openURL(`tel:${number.replace(/\s/g, '')}`);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <View style={styles.alertHeader}>
          <Text style={styles.alertTitle}>🚨 ALERTE CRISE</Text>
          <Text style={styles.alertSub}>Restez calme. Suivez les étapes ci-dessous.</Text>
        </View>

        <TouchableOpacity style={styles.bigButton} activeOpacity={0.85}>
          <Text style={styles.bigButtonText}>Mon enfant a mal</Text>
        </TouchableOpacity>

        {CRISIS_STEPS.map((step, index) => (
          <View key={step.title} style={styles.card}>
            <View style={styles.stepHeader}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepNumber}>{index + 1}</Text>
              </View>
              <Text style={styles.stepEmoji}>{step.emoji}</Text>
              <Text style={styles.stepTitle}>{step.title}</Text>
            </View>
            <Text style={styles.stepText}>{step.text}</Text>
          </View>
        ))}

        <View style={styles.emergencyCard}>
          <Text style={styles.emergencyTitle}>☎️ Numéros d’urgence</Text>
          {EMERGENCY_NUMBERS.map((item) => (
            <TouchableOpacity
              key={item.number}
              style={styles.emergencyRow}
              onPress={() => call(item.number)}
              activeOpacity={0.7}
            >
              <Text style={styles.emergencyLabel}>{item.label}</Text>
              <Text style={styles.emergencyNumber}>{item.number}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.footer}>Appui disponible 24h/24 — Restez près de votre enfant 💖</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.m },
  alertHeader: { alignItems: 'center', gap: 4 },
  alertTitle: { fontSize: 26, fontWeight: '800', color: colors.danger },
  alertSub: { ...typography.body },
  bigButton: {
    backgroundColor: colors.danger,
    borderRadius: radius.l,
    paddingVertical: spacing.m,
    alignItems: 'center',
    shadowColor: colors.danger,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  bigButtonText: { color: colors.white, fontSize: 18, fontWeight: '800' },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  stepHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.s },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: radius.round,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumber: { color: colors.white, fontWeight: '800' },
  stepEmoji: { fontSize: 22 },
  stepTitle: { ...typography.heading, flex: 1 },
  stepText: { ...typography.body },
  emergencyCard: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
    borderWidth: 2,
    borderColor: colors.primarySoftest,
  },
  emergencyTitle: { ...typography.heading, marginBottom: spacing.xs },
  emergencyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: radius.m,
    paddingVertical: spacing.s,
    paddingHorizontal: spacing.m,
  },
  emergencyLabel: { ...typography.body, flex: 1 },
  emergencyNumber: { fontSize: 17, fontWeight: '800', color: colors.primary },
  footer: { ...typography.small, textAlign: 'center', marginTop: spacing.s },
});
