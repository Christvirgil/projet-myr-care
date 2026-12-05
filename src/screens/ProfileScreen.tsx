import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, spacing, typography } from '../theme';
import { BLOOD_GROUPS } from '../data/content';
import { useCrisisEntries, useHydration, useProfile } from '../store';

export default function ProfileScreen() {
  const [profile, setProfile] = useProfile();
  const [entries] = useCrisisEntries();
  const { today } = useHydration();
  const [draft, setDraft] = useState(profile);
  const [dirty, setDirty] = useState(false);

  const update = (patch: Partial<typeof draft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setDirty(true);
  };

  const save = () => {
    setProfile(draft);
    setDirty(false);
    Alert.alert('Profil enregistré 💖', 'Les informations ont été mises à jour.');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <View style={styles.hero}>
          <View style={styles.avatar}>
            <Text style={styles.avatarEmoji}>👧</Text>
          </View>
          <Text style={styles.name}>{profile.name}</Text>
          <Text style={styles.meta}>
            {profile.age} • Groupe sanguin {profile.bloodGroup}
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{entries.length}</Text>
            <Text style={styles.statLabel}>crises notées</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{today.glasses}</Text>
            <Text style={styles.statLabel}>verres aujourd’hui</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Informations de l’enfant</Text>

          <Text style={styles.label}>Prénom</Text>
          <TextInput
            style={styles.input}
            value={draft.name}
            onChangeText={(name) => update({ name })}
            placeholder="Prénom"
            placeholderTextColor={colors.brownSoft}
          />

          <Text style={styles.label}>Âge</Text>
          <TextInput
            style={styles.input}
            value={draft.age}
            onChangeText={(age) => update({ age })}
            placeholder="Ex : 5 ans"
            placeholderTextColor={colors.brownSoft}
          />

          <Text style={styles.label}>Groupe sanguin</Text>
          <View style={styles.chipRow}>
            {BLOOD_GROUPS.map((group) => (
              <Pressable
                key={group}
                onPress={() => update({ bloodGroup: group })}
                style={[styles.chip, draft.bloodGroup === group && styles.chipActive]}
              >
                <Text style={[styles.chipText, draft.bloodGroup === group && styles.chipTextActive]}>
                  {group}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Téléphone du médecin</Text>
          <TextInput
            style={styles.input}
            value={draft.doctorPhone}
            onChangeText={(doctorPhone) => update({ doctorPhone })}
            placeholder="Ex : 01 23 45 67 89"
            placeholderTextColor={colors.brownSoft}
            keyboardType="phone-pad"
          />

          <TouchableOpacity
            style={[styles.saveButton, !dirty && styles.saveButtonDisabled]}
            onPress={save}
            disabled={!dirty}
            activeOpacity={0.8}
          >
            <Text style={styles.saveButtonText}>💾 Enregistrer</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>MYR CARE • Prendre soin de soi, chaque jour 💖</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.m },
  hero: { alignItems: 'center', gap: 4 },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoftest,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.goldSoft,
    marginBottom: spacing.s,
  },
  avatarEmoji: { fontSize: 44 },
  name: { fontSize: 24, fontWeight: '800', color: colors.brown },
  meta: { ...typography.body },
  statsRow: { flexDirection: 'row', gap: spacing.m },
  statCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    alignItems: 'center',
    gap: 2,
  },
  statValue: { fontSize: 26, fontWeight: '800', color: colors.primary },
  statLabel: { ...typography.small },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  sectionTitle: { ...typography.heading },
  label: { ...typography.small, fontWeight: '700', marginTop: spacing.xs },
  input: {
    backgroundColor: colors.background,
    borderRadius: radius.m,
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    color: colors.brown,
    fontSize: 15,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s },
  chip: {
    backgroundColor: colors.background,
    borderRadius: radius.round,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.primarySoftest,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...typography.small, fontWeight: '700' },
  chipTextActive: { color: colors.white },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.round,
    paddingVertical: spacing.m,
    alignItems: 'center',
    marginTop: spacing.s,
  },
  saveButtonDisabled: { opacity: 0.5 },
  saveButtonText: { color: colors.white, fontWeight: '800', fontSize: 16 },
  footer: { ...typography.small, textAlign: 'center', marginTop: spacing.s },
});
