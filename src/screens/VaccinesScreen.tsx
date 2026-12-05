import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Icon from '../components/Icon';
import ProfileButton from '../components/ProfileButton';
import { Card, Field, ScreenHeader, SectionTitle } from '../components/ui';
import { colors, radius, spacing, typography } from '../theme';
import { VACCINATION_TIPS } from '../data/content';
import { useVaccines, VACCINE_SEEDS, type VaccineStatus } from '../store';
import { formatDateShort } from '../utils/dates';
import { todayKey } from '../store';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Vaccines'>;

export default function VaccinesScreen({ navigation }: Props) {
  const { map, setStatus } = useVaccines();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dateDraft, setDateDraft] = useState('');

  const doneCount = VACCINE_SEEDS.filter((v) => map[v.id]?.done).length;

  const openEdit = (id: string) => {
    setEditingId(id);
    setDateDraft(map[id]?.date ?? todayKey());
  };

  const saveStatus = (id: string, status: VaccineStatus) => {
    /* Un enfant ne peut pas recevoir deux vaccins le même jour :
       on bloque et on demande de vérifier le carnet. */
    if (status.done && status.date) {
      const day = status.date.trim().slice(0, 10);
      const conflict = VACCINE_SEEDS.find(
        (vaccine) =>
          vaccine.id !== id && map[vaccine.id]?.done && map[vaccine.id]?.date?.slice(0, 10) === day
      );
      if (conflict) {
        Alert.alert(
          'Deux vaccins le même jour ?',
          `L’enfant ne peut pas avoir pris plusieurs vaccins à la même date. « ${conflict.vaccines} » est déjà noté pour ce jour. Vérifiez le carnet de santé et saisissez la bonne date pour chaque vaccin.`
        );
        return;
      }
    }
    setStatus(id, status);
    setEditingId(null);
  };

  const toggleDone = (id: string) => {
    const current = map[id] ?? { done: false };
    if (current.done) {
      saveStatus(id, { done: false });
    } else {
      openEdit(id);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <ScreenHeader title="Calendrier des vaccins" onBack={() => navigation.goBack()}  right={<ProfileButton size={34} />} />

        <Card>
          <SectionTitle icon="shield-checkmark">Couverture vaccinale</SectionTitle>
          <Text style={styles.progressText} numberOfLines={1}>
            {doneCount} vaccin{doneCount > 1 ? 's' : ''} fait{doneCount > 1 ? 's' : ''} sur{' '}
            {VACCINE_SEEDS.length}
          </Text>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.round((doneCount / VACCINE_SEEDS.length) * 100)}%` },
              ]}
            />
          </View>
        </Card>

        <Card>
          {VACCINE_SEEDS.map((vaccine, index) => {
            const status = map[vaccine.id] ?? { done: false };
            const editing = editingId === vaccine.id;
            return (
              <View
                key={vaccine.id}
                style={[styles.vaccineRow, index > 0 && styles.vaccineDivider]}
              >
                <TouchableOpacity
                  style={[styles.checkBadge, status.done && styles.checkBadgeDone]}
                  onPress={() => toggleDone(vaccine.id)}
                  activeOpacity={0.7}
                  hitSlop={8}
                >
                  {status.done ? (
                    <Icon name="checkmark" size={16} color={colors.white} />
                  ) : null}
                </TouchableOpacity>
                <View style={styles.vaccineInfo}>
                  <Text style={styles.vaccineAge} numberOfLines={1}>
                    {vaccine.age}
                  </Text>
                  <Text style={styles.vaccineName} numberOfLines={2}>
                    {vaccine.vaccines}
                  </Text>
                  {status.done && status.date ? (
                    <Text style={styles.vaccineDate} numberOfLines={1}>
                      Fait le {formatDateShort(status.date)}
                    </Text>
                  ) : null}
                </View>

                {editing ? (
                  <View style={styles.editBlock}>
                    <Field
                      label="Date (AAAA-MM-JJ)"
                      value={dateDraft}
                      onChangeText={setDateDraft}
                      placeholder="2025-01-20"
                      keyboardType="numbers-and-punctuation"
                    />
                    <View style={styles.editActions}>
                      <TouchableOpacity
                        style={styles.editSave}
                        onPress={() =>
                          saveStatus(vaccine.id, {
                            done: true,
                            date: dateDraft.trim() || todayKey(),
                          })
                        }
                      >
                        <Text style={styles.editSaveText}>Valider</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.editCancel}
                        onPress={() => setEditingId(null)}
                      >
                        <Text style={styles.editCancelText}>Annuler</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <TouchableOpacity
                    onPress={() => toggleDone(vaccine.id)}
                    activeOpacity={0.7}
                    hitSlop={8}
                  >
                    <Text style={status.done ? styles.done : styles.todo} numberOfLines={1}>
                      {status.done ? 'Fait' : 'À prévoir'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </Card>

        <Card>
          <SectionTitle icon="information-circle">Conseils avant un vaccin</SectionTitle>
          {VACCINATION_TIPS.map((tip) => (
            <View key={tip} style={styles.tipRow}>
              <Icon name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.tipText} numberOfLines={2}>
                {tip}
              </Text>
            </View>
          ))}
        </Card>

        <View style={styles.warningCard}>
          <Icon name="warning" size={20} color={colors.gold} />
          <Text style={styles.warningText} numberOfLines={3}>
            Toujours suivre l’avis de votre pédiatre pour le calendrier vaccinal de votre enfant.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.m },
  progressText: { ...typography.small, fontWeight: '700' },
  progressTrack: {
    height: 10,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoftest,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: radius.round },
  vaccineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.s,
    paddingVertical: spacing.s,
  },
  vaccineDivider: { borderTopWidth: 1, borderTopColor: colors.primarySoftest },
  checkBadge: {
    width: 28,
    height: 28,
    borderRadius: radius.round,
    borderWidth: 2,
    borderColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkBadgeDone: { backgroundColor: colors.success, borderColor: colors.success },
  vaccineInfo: { flex: 1, flexShrink: 1, gap: 2 },
  vaccineAge: { ...typography.heading, fontSize: 15, color: colors.primary },
  vaccineName: { ...typography.small },
  vaccineDate: { ...typography.small, color: colors.success, fontWeight: '600' },
  done: { color: colors.success, fontWeight: '800', fontSize: 13 },
  todo: { color: colors.gold, fontWeight: '800', fontSize: 13 },
  editBlock: { width: '100%', gap: spacing.s, marginTop: spacing.xs },
  editActions: { flexDirection: 'row', gap: spacing.s },
  editSave: {
    backgroundColor: colors.primary,
    borderRadius: radius.round,
    paddingVertical: 8,
    paddingHorizontal: 18,
  },
  editSaveText: { color: colors.white, fontWeight: '800', fontSize: 13 },
  editCancel: {
    borderRadius: radius.round,
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: colors.primarySoft,
  },
  editCancelText: { color: colors.primary, fontWeight: '800', fontSize: 13 },
  tipRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.s },
  tipText: { ...typography.small, flex: 1, flexShrink: 1 },
  warningCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    backgroundColor: colors.goldSoft,
    borderRadius: radius.l,
    padding: spacing.m,
  },
  warningText: { ...typography.small, flex: 1, flexShrink: 1 },
});
