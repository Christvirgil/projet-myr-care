import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Icon from '../components/Icon';
import ProfileButton from '../components/ProfileButton';
import {
  Card,
  EmptyState,
  Field,
  PrimaryButton,
  ScreenHeader,
  SectionTitle,
} from '../components/ui';
import { colors, radius, spacing, typography } from '../theme';
import { newId, useConsultations, type Consultation } from '../store';
import { formatDateLong } from '../utils/dates';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Consultations'>;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export default function ConsultationsScreen({ navigation }: Props) {
  const [consultations, setConsultations] = useConsultations();
  const [formOpen, setFormOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [date, setDate] = useState('');
  const [doctor, setDoctor] = useState('');
  const [place, setPlace] = useState('');
  const [reason, setReason] = useState('');
  const [summary, setSummary] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [heightCm, setHeightCm] = useState('');

  const sorted = useMemo(
    () => [...consultations].sort((a, b) => b.date.localeCompare(a.date)),
    [consultations]
  );

  const resetForm = () => {
    setDate('');
    setDoctor('');
    setPlace('');
    setReason('');
    setSummary('');
    setWeightKg('');
    setHeightCm('');
    setFormOpen(false);
  };

  const add = () => {
    if (!ISO_DATE.test(date.trim())) {
      Alert.alert('Date invalide', 'Saisissez la date au format AAAA-MM-JJ, par exemple 2025-06-15.');
      return;
    }
    const item: Consultation = {
      id: newId(),
      date: date.trim(),
      doctor: doctor.trim(),
      place: place.trim(),
      reason: reason.trim(),
      summary: summary.trim(),
      weightKg: weightKg.trim(),
      heightCm: heightCm.trim(),
    };
    setConsultations([item, ...consultations]);
    resetForm();
  };

  const remove = (id: string) => {
    Alert.alert('Supprimer', 'Supprimer cette consultation ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => setConsultations(consultations.filter((c) => c.id !== id)),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <ScreenHeader title="Consultations" onBack={() => navigation.goBack()}  right={<ProfileButton size={34} />} />

        {!formOpen ? (
          <PrimaryButton
            label="Ajouter une consultation"
            icon="add"
            onPress={() => setFormOpen(true)}
          />
        ) : (
          <Card>
            <SectionTitle icon="add-circle">Nouvelle consultation</SectionTitle>
            <Field
              label="Date (AAAA-MM-JJ)"
              value={date}
              onChangeText={setDate}
              placeholder="2025-06-15"
              keyboardType="numbers-and-punctuation"
            />
            <Field label="Médecin" value={doctor} onChangeText={setDoctor} placeholder="Dr Martin" />
            <Field
              label="Lieu"
              value={place}
              onChangeText={setPlace}
              placeholder="Hôpital, cabinet…"
            />
            <Field
              label="Motif"
              value={reason}
              onChangeText={setReason}
              placeholder="Contrôle, douleurs, bilan…"
            />
            <View style={styles.rowTwo}>
              <View style={styles.half}>
                <Field
                  label="Poids (kg)"
                  value={weightKg}
                  onChangeText={setWeightKg}
                  placeholder="18"
                  keyboardType="decimal-pad"
                />
              </View>
              <View style={styles.half}>
                <Field
                  label="Taille (cm)"
                  value={heightCm}
                  onChangeText={setHeightCm}
                  placeholder="105"
                  keyboardType="number-pad"
                />
              </View>
            </View>
            <Field
              label="Compte rendu"
              value={summary}
              onChangeText={setSummary}
              placeholder="Ce que le médecin a dit, examens prescrits…"
              multiline
            />
            <View style={styles.formActions}>
              <PrimaryButton label="Enregistrer" icon="checkmark" onPress={add} />
              <TouchableOpacity style={styles.cancelLink} onPress={resetForm}>
                <Text style={styles.cancelLinkText}>Annuler</Text>
              </TouchableOpacity>
            </View>
          </Card>
        )}

        {sorted.length === 0 ? (
          <EmptyState
            icon="clipboard-outline"
            title="Aucune consultation enregistrée"
            text="Conservez ici l'historique des visites médicales de votre enfant."
          />
        ) : (
          sorted.map((c) => {
            const expanded = expandedId === c.id;
            return (
              <Card key={c.id}>
                <TouchableOpacity
                  style={styles.itemHeader}
                  onPress={() => setExpandedId(expanded ? null : c.id)}
                  activeOpacity={0.7}
                >
                  <View style={styles.itemIcon}>
                    <Icon name="clipboard-outline" size={20} color={colors.primary} />
                  </View>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemTitle} numberOfLines={2}>
                      {c.reason || 'Consultation médicale'}
                    </Text>
                    <Text style={styles.itemMeta} numberOfLines={1}>
                      {formatDateLong(c.date)}
                    </Text>
                    {c.doctor ? (
                      <Text style={styles.itemMeta} numberOfLines={1}>
                        {c.doctor}
                      </Text>
                    ) : null}
                  </View>
                  <Icon
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color={colors.brownSoft}
                  />
                </TouchableOpacity>

                {expanded ? (
                  <View style={styles.details}>
                    {c.place ? (
                      <Text style={styles.detailLine} numberOfLines={2}>
                        Lieu : {c.place}
                      </Text>
                    ) : null}
                    {c.weightKg || c.heightCm ? (
                      <Text style={styles.detailLine} numberOfLines={1}>
                        {[c.weightKg ? `${c.weightKg} kg` : '', c.heightCm ? `${c.heightCm} cm` : '']
                          .filter(Boolean)
                          .join(' • ')}
                      </Text>
                    ) : null}
                    {c.summary ? (
                      <Text style={styles.detailSummary}>{c.summary}</Text>
                    ) : null}
                    <TouchableOpacity
                      style={styles.deleteRow}
                      onPress={() => remove(c.id)}
                      hitSlop={8}
                    >
                      <Icon name="trash-outline" size={16} color={colors.danger} />
                      <Text style={styles.deleteText}>Supprimer</Text>
                    </TouchableOpacity>
                  </View>
                ) : null}
              </Card>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.m },
  rowTwo: { flexDirection: 'row', gap: spacing.s },
  half: { flex: 1, flexShrink: 1 },
  formActions: { gap: spacing.s },
  cancelLink: { alignItems: 'center', paddingVertical: spacing.xs },
  cancelLinkText: { ...typography.small, color: colors.primary, fontWeight: '700' },
  itemHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.m },
  itemIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoftest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: { flex: 1, flexShrink: 1, gap: 2 },
  itemTitle: { ...typography.body, fontWeight: '700' },
  itemMeta: { ...typography.small },
  details: { gap: spacing.s, marginTop: spacing.s, paddingTop: spacing.s, borderTopWidth: 1, borderTopColor: colors.primarySoftest },
  detailLine: { ...typography.small, color: colors.brownSoft },
  detailSummary: { ...typography.body },
  deleteRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.xs },
  deleteText: { ...typography.small, color: colors.danger, fontWeight: '700' },
});
