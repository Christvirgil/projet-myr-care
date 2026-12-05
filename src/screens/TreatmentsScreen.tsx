import React, { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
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
import { newId, todayKey, useTreatments, type Treatment } from '../store';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Treatments'>;

const ISO_TIME = /^\d{2}:\d{2}$/;

const TIME_SUGGESTIONS = ['08:00', '12:00', '16:00', '20:00', '22:00'];

/* Aide la saisie des heures : on ne garde que les chiffres et on place
   automatiquement les deux points. « 830 » devient « 08:30 ». */
function normalizeTimesInput(raw: string): string {
  const parts: string[] = [];
  for (const token of raw.split(/[;,\s]+/)) {
    const digits = token.replace(/\D/g, '').slice(0, 4);
    if (digits.length === 0) continue;
    if (digits.length <= 2) {
      parts.push(digits);
      continue;
    }
    let hour = digits.slice(0, 2);
    let minute = digits.slice(2);
    if (digits.length === 3 && Number(digits[0]) > 2) {
      hour = `0${digits[0]}`;
      minute = digits.slice(1);
    }
    parts.push(`${hour}:${minute}`);
  }
  return parts.join(', ');
}

function addSuggestedTime(current: string, time: string): string {
  const list = current
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
  if (list.includes(time)) {
    return list.filter((t) => t !== time).join(', ');
  }
  return [...list, time].sort().join(', ');
}

export default function TreatmentsScreen({ navigation }: Props) {
  const [treatments, setTreatments] = useTreatments();
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState('');
  const [dose, setDose] = useState('');
  const [times, setTimes] = useState('');
  const [notes, setNotes] = useState('');
  const [prescriptionUri, setPrescriptionUri] = useState('');
  const [viewerUri, setViewerUri] = useState('');

  const sorted = [...treatments].sort((a, b) => Number(b.active) - Number(a.active));

  const resetForm = () => {
    setName('');
    setDose('');
    setTimes('');
    setNotes('');
    setPrescriptionUri('');
    setFormOpen(false);
  };

  const pickPrescription = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.6,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setPrescriptionUri(result.assets[0].uri);
    }
  };

  const add = () => {
    if (!name.trim()) {
      Alert.alert('Nom requis', 'Indiquez le nom du médicament ou du traitement.');
      return;
    }
    const timeList = times
      .split(/[;,]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    const invalid = timeList.find((t) => !ISO_TIME.test(t));
    if (invalid) {
      Alert.alert(
        'Heure invalide',
        `Saisissez les heures au format HH:MM, par exemple 08:00 (reçu : ${invalid}). Vous pouvez aussi toucher un horaire rapide sous le champ.`
      );
      return;
    }
    const item: Treatment = {
      id: newId(),
      name: name.trim(),
      dose: dose.trim(),
      times: timeList,
      notes: notes.trim(),
      active: true,
      takenDates: [],
      prescriptionUri: prescriptionUri || undefined,
    };
    setTreatments([item, ...treatments]);
    resetForm();
  };

  const toggleTaken = (item: Treatment) => {
    const today = todayKey();
    const wasToday = item.takenDates.includes(today);
    setTreatments(
      treatments.map((t) =>
        t.id === item.id
          ? {
              ...t,
              takenDates: wasToday
                ? t.takenDates.filter((d) => d !== today)
                : [...t.takenDates, today],
            }
          : t
      )
    );
  };

  const toggleActive = (item: Treatment) => {
    setTreatments(
      treatments.map((t) => (t.id === item.id ? { ...t, active: !t.active } : t))
    );
  };

  const remove = (id: string) => {
    Alert.alert('Supprimer', 'Supprimer ce traitement ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => setTreatments(treatments.filter((t) => t.id !== id)),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <ScreenHeader title="Traitements" onBack={() => navigation.goBack()}  right={<ProfileButton size={34} />} />

        {!formOpen ? (
          <PrimaryButton label="Ajouter un traitement" icon="add" onPress={() => setFormOpen(true)} />
        ) : (
          <Card>
            <SectionTitle icon="add-circle">Nouveau traitement</SectionTitle>
            <Field
              label="Nom du médicament"
              value={name}
              onChangeText={setName}
              placeholder="Acide folique, Hydroxyurée…"
            />
            <Field
              label="Dose"
              value={dose}
              onChangeText={setDose}
              placeholder="1 comprimé par jour"
            />
            <Field
              label="Heures de prise"
              value={times}
              onChangeText={(value) => setTimes(normalizeTimesInput(value))}
              placeholder="08:00, 20:00"
              keyboardType="numbers-and-punctuation"
            />
            <Text style={styles.timeHint}>
              Les deux points se mettent tout seuls : tapez 0830 pour 08:30, ou touchez un horaire
              rapide.
            </Text>
            <View style={styles.suggestRow}>
              {TIME_SUGGESTIONS.map((time) => {
                const selected = times
                  .split(',')
                  .map((t) => t.trim())
                  .includes(time);
                return (
                  <TouchableOpacity
                    key={time}
                    style={[styles.suggestChip, selected && styles.suggestChipActive]}
                    onPress={() => setTimes((prev) => addSuggestedTime(prev, time))}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[styles.suggestText, selected && styles.suggestTextActive]}
                      numberOfLines={1}
                    >
                      {time}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <Field
              label="Remarques (facultatif)"
              value={notes}
              onChangeText={setNotes}
              placeholder="À prendre pendant le repas…"
              multiline
            />

            <Text style={styles.prescriptionLabel}>Ordonnance (facultatif)</Text>
            <View style={styles.prescriptionRow}>
              {prescriptionUri ? (
                <TouchableOpacity onPress={() => setViewerUri(prescriptionUri)} activeOpacity={0.8}>
                  <Image source={{ uri: prescriptionUri }} style={styles.prescriptionThumb} />
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity
                style={styles.prescriptionButton}
                onPress={pickPrescription}
                activeOpacity={0.8}
              >
                <Icon name="camera" size={18} color={colors.primary} />
                <Text style={styles.prescriptionButtonText} numberOfLines={1}>
                  {prescriptionUri ? 'Changer la photo' : 'Prendre la photo de l’ordonnance'}
                </Text>
              </TouchableOpacity>
            </View>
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
            icon="medical"
            title="Aucun traitement enregistré"
            text="Ajoutez les médicaments de fond pour ne rien oublier chaque jour."
          />
        ) : (
          sorted.map((t) => {
            const isToday = t.takenDates.includes(todayKey());
            return (
              <Card key={t.id} style={!t.active && styles.inactiveCard}>
                <View style={styles.itemHeader}>
                  <View style={styles.itemIcon}>
                    <Icon name="medical" size={20} color={t.active ? colors.primary : colors.brownSoft} />
                  </View>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemTitle} numberOfLines={1}>
                      {t.name}
                    </Text>
                    {t.dose ? (
                      <Text style={styles.itemMeta} numberOfLines={1}>
                        {t.dose}
                      </Text>
                    ) : null}
                    {t.times.length > 0 ? (
                      <View style={styles.timesRow}>
                        {t.times.map((time) => (
                          <View key={time} style={styles.timeChip}>
                            <Text style={styles.timeText} numberOfLines={1}>
                              {time}
                            </Text>
                          </View>
                        ))}
                      </View>
                    ) : null}
                    {t.notes ? (
                      <Text style={styles.itemNotes} numberOfLines={2}>
                        {t.notes}
                      </Text>
                    ) : null}
                    {t.prescriptionUri ? (
                      <TouchableOpacity
                        style={styles.prescriptionLine}
                        onPress={() => setViewerUri(t.prescriptionUri as string)}
                        activeOpacity={0.8}
                      >
                        <Image source={{ uri: t.prescriptionUri }} style={styles.prescriptionMini} />
                        <Text style={styles.prescriptionLineText} numberOfLines={1}>
                          Voir l’ordonnance
                        </Text>
                        <Icon name="eye" size={16} color={colors.primary} />
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>

                <View style={styles.actionsRow}>
                  {t.active ? (
                    <TouchableOpacity
                      style={[styles.takenButton, isToday && styles.takenButtonActive]}
                      onPress={() => toggleTaken(t)}
                      activeOpacity={0.8}
                    >
                      <Icon
                        name={isToday ? 'checkmark-circle' : 'checkmark-circle-outline'}
                        size={18}
                        color={isToday ? colors.white : colors.success}
                      />
                      <Text
                        style={[styles.takenText, isToday && styles.takenTextActive]}
                        numberOfLines={1}
                      >
                        {isToday ? 'Pris aujourd’hui' : 'Marquer pris aujourd’hui'}
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <Text style={styles.inactiveLabel} numberOfLines={1}>
                      Traitement arrêté
                    </Text>
                  )}
                  <View style={styles.actionsRight}>
                    <TouchableOpacity
                      style={styles.iconButton}
                      onPress={() => toggleActive(t)}
                      hitSlop={8}
                    >
                      <Icon
                        name={t.active ? 'pause' : 'play'}
                        size={16}
                        color={colors.brownSoft}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.iconButton}
                      onPress={() => remove(t.id)}
                      hitSlop={8}
                    >
                      <Icon name="trash-outline" size={16} color={colors.danger} />
                    </TouchableOpacity>
                  </View>
                </View>
              </Card>
            );
          })
        )}

        <View style={styles.warningCard}>
          <Icon name="medical" size={20} color={colors.gold} />
          <Text style={styles.warningText} numberOfLines={3}>
            Suivez toujours la prescription du médecin. Cette liste est un aide-mémoire, pas une
            ordonnance.
          </Text>
        </View>
      </ScrollView>

      <Modal visible={viewerUri !== ''} animationType="fade" onRequestClose={() => setViewerUri('')}>
        <View style={styles.viewer}>
          <TouchableOpacity
            style={styles.viewerClose}
            onPress={() => setViewerUri('')}
            hitSlop={8}
          >
            <Icon name="close" size={26} color={colors.white} />
          </TouchableOpacity>
          {viewerUri ? (
            <Image source={{ uri: viewerUri }} style={styles.viewerImage} resizeMode="contain" />
          ) : null}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.m },
  formActions: { gap: spacing.s },
  cancelLink: { alignItems: 'center', paddingVertical: spacing.xs },
  cancelLinkText: { ...typography.small, color: colors.primary, fontWeight: '700' },
  inactiveCard: { opacity: 0.6 },
  itemHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.m },
  itemIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoftest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: { flex: 1, flexShrink: 1, gap: 4 },
  itemTitle: { ...typography.heading, fontSize: 16 },
  itemMeta: { ...typography.small },
  timesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  timeChip: {
    backgroundColor: colors.primarySoftest,
    borderRadius: radius.round,
    paddingVertical: 3,
    paddingHorizontal: 10,
  },
  timeText: { ...typography.small, fontWeight: '700', color: colors.primary },
  itemNotes: { ...typography.small, fontStyle: 'italic' },
  timeHint: { ...typography.small, marginTop: -spacing.s },
  suggestRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s, marginTop: -spacing.xs },
  suggestChip: {
    borderRadius: radius.round,
    borderWidth: 1.5,
    borderColor: colors.primarySoft,
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: colors.card,
  },
  suggestChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  suggestText: { ...typography.small, fontWeight: '800', color: colors.primary },
  suggestTextActive: { color: colors.white },
  prescriptionLabel: { ...typography.small, fontWeight: '700', marginTop: spacing.xs },
  prescriptionRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.s },
  prescriptionThumb: {
    width: 54,
    height: 72,
    borderRadius: radius.s,
    borderWidth: 1,
    borderColor: colors.primarySoft,
  },
  prescriptionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.s,
    borderRadius: radius.m,
    borderWidth: 1.5,
    borderColor: colors.primarySoft,
    borderStyle: 'dashed',
    paddingVertical: spacing.s,
    paddingHorizontal: spacing.s,
  },
  prescriptionButtonText: { ...typography.small, color: colors.primary, fontWeight: '700', flexShrink: 1 },
  prescriptionLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    marginTop: 2,
  },
  prescriptionMini: { width: 30, height: 40, borderRadius: 4, borderWidth: 1, borderColor: colors.primarySoft },
  prescriptionLineText: { ...typography.small, color: colors.primary, fontWeight: '700', flexShrink: 1 },
  viewer: {
    flex: 1,
    backgroundColor: 'rgba(30,10,20,0.97)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerClose: { position: 'absolute', top: 48, right: 20, zIndex: 1 },
  viewerImage: { width: '100%', height: '100%' },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s,
    marginTop: spacing.s,
  },
  takenButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.round,
    borderWidth: 1.5,
    borderColor: colors.success,
    paddingVertical: 8,
    paddingHorizontal: 14,
    flexShrink: 1,
  },
  takenButtonActive: { backgroundColor: colors.success },
  takenText: { ...typography.small, fontWeight: '700', color: colors.success, flexShrink: 1 },
  takenTextActive: { color: colors.white },
  actionsRight: { flexDirection: 'row', gap: spacing.s },
  iconButton: {
    width: 34,
    height: 34,
    borderRadius: radius.round,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inactiveLabel: { ...typography.small, color: colors.brownSoft, fontWeight: '700', flexShrink: 1 },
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
