import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, spacing, typography } from '../theme';
import { COMMANDMENTS, VACCINATION_SCHEDULE, VACCINATION_TIPS } from '../data/content';

type Section = 'conseils' | 'vaccins';

export default function ResourcesScreen() {
  const [section, setSection] = useState<Section>('conseils');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <Text style={styles.title}>📚 Ressources</Text>

        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, section === 'conseils' && styles.tabActive]}
            onPress={() => setSection('conseils')}
          >
            <Text style={[styles.tabText, section === 'conseils' && styles.tabTextActive]}>
              🌟 Les 10 commandements
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, section === 'vaccins' && styles.tabActive]}
            onPress={() => setSection('vaccins')}
          >
            <Text style={[styles.tabText, section === 'vaccins' && styles.tabTextActive]}>
              💉 Vaccination
            </Text>
          </TouchableOpacity>
        </View>

        {section === 'conseils' ? (
          <>
            <View style={styles.introCard}>
              <Text style={styles.introTitle}>Les 10 commandements de l’enfant drépanocytaire</Text>
              <Text style={styles.introText}>Conseils pour rester fort·e et en bonne santé !</Text>
            </View>
            {COMMANDMENTS.map((item, index) => (
              <View key={item.title} style={styles.card}>
                <View style={styles.row}>
                  <Text style={styles.emoji}>{item.emoji}</Text>
                  <View style={styles.textBlock}>
                    <Text style={styles.cardTitle}>
                      {index + 1}. {item.title}
                    </Text>
                    <Text style={styles.cardText}>{item.text}</Text>
                  </View>
                </View>
              </View>
            ))}
            <View style={styles.tipCard}>
              <Text style={styles.tipText}>
                💧 Conseil : boire de l’eau régulièrement, ton corps te dira merci ❤️
              </Text>
            </View>
          </>
        ) : (
          <>
            <View style={styles.introCard}>
              <Text style={styles.introTitle}>Calendrier de vaccination</Text>
              <Text style={styles.introText}>Protéger votre enfant, c’est le vacciner.</Text>
            </View>
            <View style={styles.card}>
              {VACCINATION_SCHEDULE.map((item, index) => (
                <View key={item.age} style={[styles.vaccineRow, index > 0 && styles.vaccineDivider]}>
                  <Text style={styles.vaccineAge}>{item.age}</Text>
                  <Text style={styles.vaccineName}>{item.vaccines}</Text>
                </View>
              ))}
            </View>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Pourquoi vacciner ?</Text>
              <Text style={styles.cardText}>
                • Protège contre les maladies graves{'\n'}• Renforce le système immunitaire{'\n'}•
                Protège aussi les camarades et la communauté
              </Text>
            </View>
            <View style={styles.tipCard}>
              {VACCINATION_TIPS.map((tip) => (
                <Text key={tip} style={styles.tipText}>
                  ✔️ {tip}
                </Text>
              ))}
            </View>
          </>
        )}

        <Text style={styles.footer}>
          Toujours suivre l’avis de votre pédiatre ou professionnel de santé.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.m },
  title: { fontSize: 24, fontWeight: '800', color: colors.brown },
  tabs: { flexDirection: 'row', gap: spacing.s },
  tab: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.round,
    paddingVertical: spacing.s,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.primarySoftest,
  },
  tabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { ...typography.small, fontWeight: '700', color: colors.brown },
  tabTextActive: { color: colors.white },
  introCard: {
    backgroundColor: colors.primarySoftest,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: 4,
  },
  introTitle: { ...typography.heading, fontSize: 19 },
  introText: { ...typography.body, fontStyle: 'italic' },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.m },
  emoji: { fontSize: 26 },
  textBlock: { flex: 1, gap: 2 },
  cardTitle: { ...typography.heading, fontSize: 16 },
  cardText: { ...typography.body, lineHeight: 22 },
  tipCard: {
    backgroundColor: colors.goldSoft,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.xs,
  },
  tipText: { ...typography.body, lineHeight: 22 },
  vaccineRow: { gap: 2, paddingVertical: spacing.s },
  vaccineDivider: { borderTopWidth: 1, borderTopColor: colors.primarySoftest },
  vaccineAge: { ...typography.heading, fontSize: 15, color: colors.primary },
  vaccineName: { ...typography.body },
  footer: { ...typography.small, textAlign: 'center', marginTop: spacing.s },
});
