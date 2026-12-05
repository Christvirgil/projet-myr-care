import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TouchableOpacity } from 'react-native';
import { colors, radius, spacing, typography } from '../theme';
import { VACCINATION_SCHEDULE } from '../data/content';
import { useProfile } from '../store';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'HealthBook'>;

export default function HealthBookScreen({ navigation }: Props) {
  const [profile] = useProfile();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>← Retour</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>📔 Carnet de santé</Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Identité</Text>
          <Text style={styles.line}>
            👧 Prénom : <Text style={styles.bold}>{profile.name}</Text>
          </Text>
          <Text style={styles.line}>
            🎂 Âge : <Text style={styles.bold}>{profile.age}</Text>
          </Text>
          <Text style={styles.line}>
            🩸 Groupe sanguin : <Text style={styles.bold}>{profile.bloodGroup}</Text>
          </Text>
          <Text style={styles.line}>
            💊 Traitement de fond : <Text style={styles.bold}>Acide folique / Hydroxyurée</Text>
          </Text>
          <Text style={styles.line}>
            🩺 Médecin :{' '}
            <Text style={styles.bold}>{profile.doctorPhone || 'à compléter dans le profil'}</Text>
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>💉 Calendrier des vaccins</Text>
          {VACCINATION_SCHEDULE.map((item, index) => (
            <View key={item.age} style={[styles.vaccineRow, index > 0 && styles.vaccineDivider]}>
              <View style={styles.checkBadge}>
                <Text style={styles.checkText}>{index < 2 ? '✓' : ' '}</Text>
              </View>
              <View style={styles.vaccineInfo}>
                <Text style={styles.vaccineAge}>{item.age}</Text>
                <Text style={styles.vaccineName}>{item.vaccines}</Text>
              </View>
              <Text style={index < 2 ? styles.done : styles.todo}>
                {index < 2 ? 'Fait' : 'À prévoir'}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.tipCard}>
          <Text style={styles.tipText}>
            Gardez le carnet de vaccination à jour et présentez-le à chaque consultation.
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
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  sectionTitle: { ...typography.heading },
  line: { ...typography.body, lineHeight: 26 },
  bold: { fontWeight: '700' },
  vaccineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    paddingVertical: spacing.s,
  },
  vaccineDivider: { borderTopWidth: 1, borderTopColor: colors.primarySoftest },
  checkBadge: {
    width: 28,
    height: 28,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoftest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: { color: colors.success, fontWeight: '800' },
  vaccineInfo: { flex: 1 },
  vaccineAge: { ...typography.heading, fontSize: 15, color: colors.primary },
  vaccineName: { ...typography.small },
  done: { color: colors.success, fontWeight: '800', fontSize: 13 },
  todo: { color: colors.gold, fontWeight: '800', fontSize: 13 },
  tipCard: {
    backgroundColor: colors.goldSoft,
    borderRadius: radius.l,
    padding: spacing.m,
  },
  tipText: { ...typography.body, lineHeight: 22 },
});
