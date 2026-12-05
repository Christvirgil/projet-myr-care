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
import { newId, useAppointments, type Appointment } from '../store';
import { formatDateLong } from '../utils/dates';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Appointments'>;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_TIME = /^\d{2}:\d{2}$/;
const NOW = Date.now();

export default function AppointmentsScreen({ navigation }: Props) {
  const [appointments, setAppointments] = useAppointments();
  const [formOpen, setFormOpen] = useState(false);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [place, setPlace] = useState('');
  const [doctor, setDoctor] = useState('');
  const [reason, setReason] = useState('');

  const { upcoming, past } = useMemo(() => {
    const sorted = [...appointments].sort((a, b) =>
      `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)
    );
    return {
      upcoming: sorted.filter(
        (a) => !a.done && new Date(`${a.date}T${a.time || '00:00'}`).getTime() >= NOW
      ),
      past: sorted
        .filter((a) => a.done || new Date(`${a.date}T${a.time || '00:00'}`).getTime() < NOW)
        .reverse(),
    };
  }, [appointments]);

  const resetForm = () => {
    setDate('');
    setTime('');
    setPlace('');
    setDoctor('');
    setReason('');
    setFormOpen(false);
  };

  const add = () => {
    if (!ISO_DATE.test(date.trim())) {
      Alert.alert('Date invalide', 'Saisissez la date au format AAAA-MM-JJ, par exemple 2025-06-15.');
      return;
    }
    if (time.trim() && !ISO_TIME.test(time.trim())) {
      Alert.alert('Heure invalide', "Saisissez l'heure au format HH:MM, par exemple 14:30.");
      return;
    }
    const item: Appointment = {
      id: newId(),
      date: date.trim(),
      time: time.trim(),
      place: place.trim(),
      doctor: doctor.trim(),
      reason: reason.trim(),
      done: false,
    };
    setAppointments([item, ...appointments]);
    resetForm();
  };

  const markDone = (id: string) => {
    setAppointments(appointments.map((a) => (a.id === id ? { ...a, done: true } : a)));
  };

  const remove = (id: string) => {
    Alert.alert('Supprimer', 'Supprimer ce rendez-vous ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => setAppointments(appointments.filter((a) => a.id !== id)),
      },
    ]);
  };

  const renderItem = (item: Appointment, isUpcoming: boolean) => (
    <View key={item.id} style={styles.itemCard}>
      <View style={styles.dateBadge}>
        <Text style={styles.dateBadgeDay} numberOfLines={1}>
          {item.date.slice(8, 10)}
        </Text>
        <Text style={styles.dateBadgeMonth} numberOfLines={1}>
          {item.date.slice(5, 7)}
        </Text>
      </View>
      <View style={styles.itemInfo}>
        <Text style={styles.itemTitle} numberOfLines={2}>
          {item.reason || 'Rendez-vous médical'}
        </Text>
        <Text style={styles.itemMeta} numberOfLines={2}>
          {formatDateLong(item.date)}
          {item.time ? ` à ${item.time}` : ''}
        </Text>
        {item.place || item.doctor ? (
          <Text style={styles.itemMeta} numberOfLines={2}>
            {[item.doctor, item.place].filter(Boolean).join(' • ')}
          </Text>
        ) : null}
        {!isUpcoming && item.done ? (
          <Text style={styles.itemDone}>Effectué</Text>
        ) : null}
      </View>
      <View style={styles.itemActions}>
        {isUpcoming ? (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => markDone(item.id)}
            hitSlop={8}
          >
            <Icon name="checkmark" size={18} color={colors.success} />
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity style={styles.iconButton} onPress={() => remove(item.id)} hitSlop={8}>
          <Icon name="trash-outline" size={18} color={colors.danger} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <ScreenHeader title="Rendez-vous" onBack={() => navigation.goBack()}  right={<ProfileButton size={34} />} />

        {!formOpen ? (
          <PrimaryButton
            label="Ajouter un rendez-vous"
            icon="add"
            onPress={() => setFormOpen(true)}
          />
        ) : (
          <Card>
            <SectionTitle icon="add-circle">Nouveau rendez-vous</SectionTitle>
            <Field
              label="Date (AAAA-MM-JJ)"
              value={date}
              onChangeText={setDate}
              placeholder="2025-06-15"
              keyboardType="numbers-and-punctuation"
            />
            <View style={styles.rowTwo}>
              <View style={styles.half}>
                <Field
                  label="Heure (HH:MM)"
                  value={time}
                  onChangeText={setTime}
                  placeholder="14:30"
                  keyboardType="numbers-and-punctuation"
                />
              </View>
              <View style={styles.half}>
                <Field
                  label="Lieu"
                  value={place}
                  onChangeText={setPlace}
                  placeholder="Hôpital, cabinet…"
                />
              </View>
            </View>
            <Field
              label="Médecin"
              value={doctor}
              onChangeText={setDoctor}
              placeholder="Dr Martin"
            />
            <Field
              label="Motif"
              value={reason}
              onChangeText={setReason}
              placeholder="Contrôle trimestriel, bilan…"
            />
            <View style={styles.formActions}>
              <PrimaryButton label="Enregistrer" icon="checkmark" onPress={add} />
              <TouchableOpacity style={styles.cancelLink} onPress={resetForm}>
                <Text style={styles.cancelLinkText}>Annuler</Text>
              </TouchableOpacity>
            </View>
          </Card>
        )}

        <Text style={styles.sectionLabel}>À venir ({upcoming.length})</Text>
        {upcoming.length === 0 ? (
          <EmptyState
            icon="calendar-outline"
            title="Aucun rendez-vous prévu"
            text="Ajoutez les prochaines visites médicales pour être rappelé ici."
          />
        ) : (
          upcoming.map((a) => renderItem(a, true))
        )}

        {past.length > 0 ? (
          <>
            <Text style={styles.sectionLabel}>Passés ({past.length})</Text>
            {past.map((a) => renderItem(a, false))}
          </>
        ) : null}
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
  sectionLabel: { ...typography.heading, marginTop: spacing.xs },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
  },
  dateBadge: {
    width: 48,
    borderRadius: radius.m,
    backgroundColor: colors.primarySoftest,
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  dateBadgeDay: { fontSize: 18, fontWeight: '800', color: colors.primary },
  dateBadgeMonth: { ...typography.small, fontWeight: '700', color: colors.primary },
  itemInfo: { flex: 1, flexShrink: 1, gap: 2 },
  itemTitle: { ...typography.body, fontWeight: '700' },
  itemMeta: { ...typography.small },
  itemDone: { ...typography.small, color: colors.success, fontWeight: '700' },
  itemActions: { alignItems: 'flex-end', gap: spacing.s },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: radius.round,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
