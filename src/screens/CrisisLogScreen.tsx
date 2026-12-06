import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import ProfileButton from '../components/ProfileButton';
import SelectModal, { type SelectOption } from '../components/SelectModal';
import { Card, EmptyState, PrimaryButton, SectionTitle, StatCard } from '../components/ui';
import { colors, radius, spacing, typography } from '../theme';
import {
  CRISIS_LOCATIONS,
  CRISIS_SYMPTOMS,
  CRISIS_TAGS,
  HYDRATION_GOAL_ML,
  HYDRATION_GLASS_ML,
  MOODS,
  PAIN_LABELS,
} from '../data/content';
import {
  newId,
  todayKey,
  useCrisisEntries,
  useHydration,
  useTreatments,
  useVaccines,
  VACCINE_SEEDS,
  type CrisisEntry,
} from '../store';
import { formatDateLong, formatDateShort, daysSinceLabel } from '../utils/dates';

const DURATIONS = [15, 30, 60, 120, 240, 480, 720, 1440, 2880, 4320, 10080, 20160];

function formatDuration(minutes: number) {
  if (!minutes) return '';
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 1440) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m ? `${h} h ${m}` : `${h} h`;
  }
  if (minutes % 10080 === 0) {
    const w = minutes / 10080;
    return w > 1 ? `${w} semaines` : '1 semaine';
  }
  const d = minutes / 1440;
  return d > 1 ? `${d} jours` : '1 jour';
}

const PAIN_OPTIONS: SelectOption[] = Array.from({ length: 11 }, (_, i) => ({
  id: `${i}`,
  label: `${i}/10 — ${PAIN_LABELS[i]}`,
}));

const DURATION_OPTIONS: SelectOption[] = DURATIONS.map((d) => ({
  id: `${d}`,
  label: formatDuration(d),
}));

const LOCATION_OPTIONS: SelectOption[] = CRISIS_LOCATIONS.map((l) => ({ id: l, label: l }));
const SYMPTOM_OPTIONS: SelectOption[] = CRISIS_SYMPTOMS.map((s) => ({ id: s, label: s }));
const MOOD_OPTIONS: SelectOption[] = MOODS.map((m) => ({ id: m.id, label: m.label }));
const TAG_OPTIONS: SelectOption[] = CRISIS_TAGS.map((t) => ({ id: t.id, label: t.label }));

/* Compatibilité : les anciennes entrées ont location (string), les nouvelles locations (string[]). */
function entryLocations(entry: CrisisEntry): string[] {
  return entry.locations ?? (entry.location ? [entry.location] : []);
}

type ModalKey = 'pain' | 'duration' | 'location' | 'symptoms' | 'mood' | 'tags' | null;

type Row =
  | { kind: 'day'; key: string; label: string }
  | { kind: 'vaccine'; key: string; day: string; name: string }
  | { kind: 'entry'; entry: CrisisEntry };

function dayLabel(dateKey: string) {
  if (dateKey === todayKey()) return "Aujourd'hui";
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (dateKey === yesterday) return 'Hier';
  return formatDateLong(`${dateKey}T12:00:00`);
}

export default function CrisisLogScreen() {
  const [entries, setEntries] = useCrisisEntries();
  const { days: hydrationDays } = useHydration();
  const [treatments] = useTreatments();
  const { map: vaccineMap } = useVaccines();

  const [formOpen, setFormOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [pain, setPain] = useState(3);
  const [duration, setDuration] = useState(30);
  const [locations, setLocations] = useState<string[]>([]);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [mood, setMood] = useState('calme');
  const [openModal, setOpenModal] = useState<ModalKey>(null);

  const sorted = useMemo(
    () => [...entries].sort((a, b) => b.date.localeCompare(a.date)),
    [entries]
  );

  /* Vaccins faits, rangés par jour : ils apparaissent dans l'histoire du journal. */
  const vaccineByDay = useMemo(() => {
    const byDay = new Map<string, string[]>();
    for (const seed of VACCINE_SEEDS) {
      const status = vaccineMap[seed.id];
      if (!status?.done || !status.date) continue;
      const day = status.date.slice(0, 10);
      const list = byDay.get(day) ?? [];
      list.push(seed.vaccines);
      byDay.set(day, list);
    }
    return byDay;
  }, [vaccineMap]);

  const rows = useMemo<Row[]>(() => {
    const days = new Set<string>();
    for (const entry of sorted) days.add(entry.date.slice(0, 10));
    for (const day of vaccineByDay.keys()) days.add(day);
    const sortedDays = [...days].sort((a, b) => b.localeCompare(a));
    const out: Row[] = [];
    for (const day of sortedDays) {
      out.push({ kind: 'day', key: day, label: dayLabel(day) });
      for (const name of vaccineByDay.get(day) ?? []) {
        out.push({ kind: 'vaccine', key: `vaccine-${day}-${name}`, day, name });
      }
      for (const entry of sorted.filter((e) => e.date.slice(0, 10) === day)) {
        out.push({ kind: 'entry', entry });
      }
    }
    return out;
  }, [sorted, vaccineByDay]);

  const monthCount = useMemo(() => {
    const start = new Date();
    start.setMonth(start.getMonth() - 1);
    return entries.filter((e) => new Date(e.date) >= start).length;
  }, [entries]);

  const lastCrisis = sorted[0] ?? null;
  const detailEntry = entries.find((e) => e.id === detailId) ?? null;

  const detailDayKey = detailEntry ? detailEntry.date.slice(0, 10) : '';
  const detailHydration = detailDayKey ? hydrationDays[detailDayKey] : undefined;
  const detailVaccines = detailDayKey ? vaccineByDay.get(detailDayKey) ?? [] : [];
  const detailMeds = useMemo(() => {
    if (!detailEntry) return [];
    return treatments
      .filter((t) => t.active)
      .map((t) => ({
        name: t.name,
        taken: t.takenDates.includes(detailDayKey),
      }));
  }, [detailEntry, treatments, detailDayKey]);

  const toggleIn = (list: string[], setList: (next: string[]) => void, id: string) =>
    setList(list.includes(id) ? list.filter((t) => t !== id) : [...list, id]);

  const closeForm = () => {
    setFormOpen(false);
    setNotes('');
    setTags([]);
    setSymptoms([]);
    setLocations([]);
    setPain(3);
    setDuration(30);
    setMood('calme');
  };

  const save = () => {
    const entry: CrisisEntry = {
      id: newId(),
      date: new Date().toISOString(),
      pain,
      durationMinutes: duration,
      locations,
      symptoms,
      notes: notes.trim(),
      tags,
      mood,
    };
    setEntries([entry, ...entries]);
    closeForm();
    Alert.alert('Entrée enregistrée', 'Le journal a été mis à jour.');
  };

  const removeEntry = (id: string) => {
    Alert.alert('Supprimer', 'Supprimer cette entrée du journal ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          setEntries(entries.filter((e) => e.id !== id));
          setDetailId(null);
        },
      },
    ]);
  };

  const closeModal = () => setOpenModal(null);

  const selectorRow = (
    key: Exclude<ModalKey, null>,
    icon: Parameters<typeof Icon>[0]['name'],
    label: string,
    value: string
  ) => (
    <TouchableOpacity style={styles.selectorRow} onPress={() => setOpenModal(key)} activeOpacity={0.7}>
      <Icon name={icon} size={18} color={colors.goldDeep} />
      <Text style={styles.selectorLabel} numberOfLines={1}>
        {label}
      </Text>
      <Text style={[styles.selectorValue, !value && styles.selectorPlaceholder]} numberOfLines={1}>
        {value || 'Choisir'}
      </Text>
      <Icon name="chevron-down" size={16} color={colors.brownSoft} />
    </TouchableOpacity>
  );

  const renderRow = ({ item }: { item: Row }) => {
    if (item.kind === 'day') {
      return (
        <View style={styles.dayHeader}>
          <View style={styles.dayLine} />
          <Text style={styles.dayLabel}>{item.label}</Text>
          <View style={styles.dayLine} />
        </View>
      );
    }
    if (item.kind === 'vaccine') {
      return (
        <View style={styles.vaccineCard}>
          <View style={styles.vaccineIcon}>
            <Icon name="shield-checkmark" size={18} color={colors.success} />
          </View>
          <View style={styles.vaccineTextWrap}>
            <Text style={styles.vaccineTitle}>Vaccin fait ce jour-là</Text>
            <Text style={styles.vaccineName}>{item.name}</Text>
          </View>
        </View>
      );
    }
    const entry = item.entry;
    const severity =
      entry.pain >= 8 ? colors.danger : entry.pain >= 5 ? colors.gold : colors.success;
    return (
      <TouchableOpacity
        style={styles.entryCard}
        onPress={() => setDetailId(entry.id)}
        activeOpacity={0.8}
      >
        <View style={styles.entryHeader}>
          <View style={styles.entryDateBlock}>
            <Text style={styles.entryDate}>{formatDateShort(entry.date)}</Text>
            <Text style={styles.entrySince}>{daysSinceLabel(entry.date)}</Text>
          </View>
          <View style={[styles.painBadge, { backgroundColor: `${severity}1A` }]}>
            <Text style={[styles.painBadgeText, { color: severity }]}>
              {entry.pain}/10 — {PAIN_LABELS[entry.pain]}
            </Text>
          </View>
        </View>
        <View style={styles.factRow}>
          {entry.mood ? (
            <View style={styles.fact}>
              <Icon name="happy-outline" size={14} color={colors.brownSoft} />
              <Text style={styles.factText}>
                {MOODS.find((m) => m.id === entry.mood)?.label}
              </Text>
            </View>
          ) : null}
          {entry.durationMinutes ? (
            <View style={styles.fact}>
              <Icon name="time-outline" size={14} color={colors.brownSoft} />
              <Text style={styles.factText}>{formatDuration(entry.durationMinutes)}</Text>
            </View>
          ) : null}
          {entry.symptoms.length > 0 ? (
            <View style={styles.fact}>
              <Icon name="thermometer-outline" size={14} color={colors.brownSoft} />
              <Text style={styles.factText}>
                {entry.symptoms.length} symptôme{entry.symptoms.length > 1 ? 's' : ''}
              </Text>
            </View>
          ) : null}
          {entryLocations(entry).length > 0 ? (
            <View style={styles.fact}>
              <Icon name="body-outline" size={14} color={colors.brownSoft} />
              <Text style={styles.factText}>
                {entryLocations(entry).length} endroit{entryLocations(entry).length > 1 ? 's' : ''}
              </Text>
            </View>
          ) : null}
        </View>
        <View style={styles.entryFooter}>
          <Text style={styles.readMore}>Voir ce qui s’est passé</Text>
          <Icon name="chevron-forward" size={16} color={colors.primary} />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={rows}
        keyExtractor={(item, index) =>
          item.kind === 'day' || item.kind === 'vaccine'
            ? item.key
            : `entry-${item.entry.id}-${index}`
        }
        renderItem={renderRow}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerRow}>
              <Text style={styles.title}>Journal de crise</Text>
              <ProfileButton size={36} />
            </View>


            <View style={styles.statsRow}>
              <StatCard value={entries.length} label="crises notées" icon="pulse" />
              <StatCard value={monthCount} label="dernier mois" icon="calendar-outline" />
              <StatCard
                value={lastCrisis ? daysSinceLabel(lastCrisis.date).replace('il y a ', '') : '—'}
                label="dernière crise"
                icon="time-outline"
              />
            </View>

            <PrimaryButton
              label="Noter une crise"
              icon="add"
              onPress={() => setFormOpen(true)}
            />

            <Text style={styles.historyTitle}>Historique</Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="pulse-outline"
            title="Aucune crise notée"
            text="Notez chaque épisode : le journal racontera l'histoire jour par jour."
          />
        }
        contentContainerStyle={styles.listContent}
      />

      {/* Formulaire : nouvelle entrée */}
      <Modal visible={formOpen} animationType="slide" onRequestClose={closeForm}>
        <SafeAreaView style={styles.formSafe} edges={['top', 'bottom']}>
          <ScrollView contentContainerStyle={styles.formContent} bounces={false}>
            <View style={styles.formHeader}>
              <TouchableOpacity style={styles.backButton} onPress={closeForm} hitSlop={8}>
                <Icon name="chevron-back" size={20} color={colors.primary} />
                <Text style={styles.backLabel}>Retour</Text>
              </TouchableOpacity>
              <Text style={styles.formTitle}>Nouvelle crise</Text>
              <View style={{ width: 78 }} />
            </View>

            <Card>
              {selectorRow('pain', 'pulse', 'Douleur', `${pain}/10 — ${PAIN_LABELS[pain]}`)}
              {selectorRow('duration', 'time-outline', 'Durée', formatDuration(duration))}
              {selectorRow('location', 'body-outline', 'Localisation', locations.join(' • '))}
              {selectorRow(
                'symptoms',
                'thermometer-outline',
                'Symptômes',
                symptoms.length ? `${symptoms.length} sélectionné${symptoms.length > 1 ? 's' : ''}` : ''
              )}
              {selectorRow(
                'mood',
                'happy-outline',
                'Humeur',
                MOODS.find((m) => m.id === mood)?.label ?? ''
              )}
              {selectorRow(
                'tags',
                'medkit-outline',
                'Ce qui a été fait',
                tags.length ? `${tags.length} sélectionné${tags.length > 1 ? 's' : ''}` : ''
              )}

              <TextInput
                style={styles.input}
                placeholder="Notes : ce qui a soulagé, ce qui a inquiété…"
                placeholderTextColor={colors.brownSoft}
                multiline
                value={notes}
                onChangeText={setNotes}
              />
              <PrimaryButton label="Enregistrer" icon="checkmark" onPress={save} />
            </Card>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Detail d'une entree */}
      <Modal visible={detailEntry !== null} animationType="slide" onRequestClose={() => setDetailId(null)}>
        <SafeAreaView style={styles.formSafe} edges={['top', 'bottom']}>
          <ScrollView contentContainerStyle={styles.formContent} bounces={false}>
            <View style={styles.formHeader}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => setDetailId(null)}
                hitSlop={8}
              >
                <Icon name="chevron-back" size={20} color={colors.primary} />
                <Text style={styles.backLabel}>Retour</Text>
              </TouchableOpacity>
              <Text style={styles.formTitle} numberOfLines={1}>
                Le jour raconté
              </Text>
              <View style={{ width: 78 }} />
            </View>

            {detailEntry ? (
              <>
                <Card>
                  <SectionTitle icon="calendar">{formatDateLong(detailEntry.date)}</SectionTitle>
                  <View style={styles.detailLine}>
                    <Icon name="pulse" size={18} color={colors.primary} />
                    <Text style={styles.detailText}>
                      Douleur : {detailEntry.pain}/10 — {PAIN_LABELS[detailEntry.pain]}
                    </Text>
                  </View>
                  {detailEntry.durationMinutes ? (
                    <View style={styles.detailLine}>
                      <Icon name="time-outline" size={18} color={colors.brownSoft} />
                      <Text style={styles.detailText}>
                        Durée : {formatDuration(detailEntry.durationMinutes)}
                      </Text>
                    </View>
                  ) : null}
                  {entryLocations(detailEntry).length > 0 ? (
                    <View style={styles.detailLine}>
                      <Icon name="body-outline" size={18} color={colors.brownSoft} />
                      <Text style={styles.detailText}>
                        Localisation : {entryLocations(detailEntry).join(', ')}
                      </Text>
                    </View>
                  ) : null}
                  {detailEntry.mood ? (
                    <View style={styles.detailLine}>
                      <Icon name="happy-outline" size={18} color={colors.brownSoft} />
                      <Text style={styles.detailText}>
                        Humeur : {MOODS.find((m) => m.id === detailEntry.mood)?.label}
                      </Text>
                    </View>
                  ) : null}
                </Card>

                <Card>
                  <SectionTitle icon="water">A-t-il bu ce jour-là ?</SectionTitle>
                  {detailHydration && detailHydration.glasses > 0 ? (
                    <Text style={styles.detailText}>
                      {detailHydration.glasses} verre{detailHydration.glasses > 1 ? 's' : ''} (
                      {detailHydration.glasses * HYDRATION_GLASS_ML} ml sur {HYDRATION_GOAL_ML} ml)
                    </Text>
                  ) : (
                    <Text style={styles.detailMuted}>
                      Aucune hydratation enregistrée pour ce jour.
                    </Text>
                  )}
                </Card>

                {detailVaccines.length > 0 ? (
                  <Card>
                    <SectionTitle icon="shield-checkmark">Vaccins ce jour-là</SectionTitle>
                    {detailVaccines.map((name) => (
                      <View key={name} style={styles.detailLine}>
                        <Icon name="checkmark-circle" size={18} color={colors.success} />
                        <Text style={styles.detailText}>{name}</Text>
                      </View>
                    ))}
                  </Card>
                ) : null}

                <Card>
                  <SectionTitle icon="medical">A-t-il pris ses médicaments ?</SectionTitle>
                  {detailMeds.length === 0 ? (
                    <Text style={styles.detailMuted}>
                      Aucun traitement actif enregistré.
                    </Text>
                  ) : (
                    detailMeds.map((med) => (
                      <View key={med.name} style={styles.detailLine}>
                        <Icon
                          name={med.taken ? 'checkmark-circle' : 'close-circle'}
                          size={18}
                          color={med.taken ? colors.success : colors.brownSoft}
                        />
                        <Text style={styles.detailText}>
                          {med.name} — {med.taken ? 'pris' : 'non noté'}
                        </Text>
                      </View>
                    ))
                  )}
                </Card>

                {detailEntry.symptoms.length > 0 ? (
                  <Card>
                    <SectionTitle icon="thermometer-outline">Symptômes</SectionTitle>
                    {detailEntry.symptoms.map((s) => (
                      <Text key={s} style={styles.detailText}>
                        • {s}
                      </Text>
                    ))}
                  </Card>
                ) : null}

                {detailEntry.tags.length > 0 || detailEntry.notes ? (
                  <Card>
                    <SectionTitle icon="medkit-outline">Ce qui a été fait</SectionTitle>
                    {detailEntry.tags.map((id) => {
                      const tag = CRISIS_TAGS.find((t) => t.id === id);
                      return tag ? (
                        <Text key={id} style={styles.detailText}>
                          • {tag.label}
                        </Text>
                      ) : null;
                    })}
                    {detailEntry.notes ? (
                      <Text style={styles.detailNotes}>{detailEntry.notes}</Text>
                    ) : null}
                  </Card>
                ) : null}

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => removeEntry(detailEntry.id)}
                  activeOpacity={0.8}
                >
                  <Icon name="trash-outline" size={16} color={colors.danger} />
                  <Text style={styles.deleteText}>Supprimer cette entrée</Text>
                </TouchableOpacity>
              </>
            ) : null}
          </ScrollView>
        </SafeAreaView>
      </Modal>

      <SelectModal
        visible={openModal === 'pain'}
        title="Niveau de douleur"
        options={PAIN_OPTIONS}
        selected={[`${pain}`]}
        onClose={closeModal}
        onToggle={(id) => setPain(Number(id))}
      />
      <SelectModal
        visible={openModal === 'duration'}
        title="Durée de la crise"
        options={DURATION_OPTIONS}
        selected={[`${duration}`]}
        onClose={closeModal}
        onToggle={(id) => setDuration(Number(id))}
      />
      <SelectModal
        visible={openModal === 'location'}
        title="Localisation de la douleur"
        options={LOCATION_OPTIONS}
        selected={locations}
        multi
        onClose={closeModal}
        onToggle={(id) => toggleIn(locations, setLocations, id)}
      />
      <SelectModal
        visible={openModal === 'symptoms'}
        title="Symptômes observés"
        options={SYMPTOM_OPTIONS}
        selected={symptoms}
        multi
        onClose={closeModal}
        onToggle={(id) => toggleIn(symptoms, setSymptoms, id)}
      />
      <SelectModal
        visible={openModal === 'mood'}
        title="Humeur de l'enfant"
        options={MOOD_OPTIONS}
        selected={[mood]}
        onClose={closeModal}
        onToggle={(id) => setMood(id)}
      />
      <SelectModal
        visible={openModal === 'tags'}
        title="Ce qui a été fait"
        options={TAG_OPTIONS}
        selected={tags}
        multi
        onClose={closeModal}
        onToggle={(id) => toggleIn(tags, setTags, id)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  listContent: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.m },
  header: { gap: spacing.m },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  vaccineCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    backgroundColor: colors.card,
    borderRadius: radius.m,
    padding: spacing.s,
    borderWidth: 1.5,
    borderColor: colors.success,
  },
  vaccineIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoftest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vaccineTextWrap: { flex: 1, flexShrink: 1 },
  vaccineTitle: { ...typography.small, fontWeight: '800', color: colors.success },
  vaccineName: { ...typography.small, flexShrink: 1 },
  title: { fontSize: 24, fontWeight: '800', color: colors.brown },
  statsRow: { flexDirection: 'row', gap: spacing.s },
  historyTitle: { ...typography.heading, marginTop: spacing.s },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    marginTop: spacing.s,
  },
  dayLine: { flex: 1, height: 1, backgroundColor: colors.primarySoft },
  dayLabel: { ...typography.small, color: colors.primary, fontWeight: '800' },
  entryCard: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.s,
  },
  entryDateBlock: { flexShrink: 1, gap: 1 },
  entryDate: { ...typography.body, fontWeight: '700' },
  entrySince: { ...typography.small },
  painBadge: {
    borderRadius: radius.round,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexShrink: 1,
  },
  painBadgeText: { fontWeight: '800', fontSize: 12 },
  factRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.m },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  factText: { ...typography.small },
  entryFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 2 },
  readMore: { ...typography.small, color: colors.primary, fontWeight: '700' },
  formSafe: { flex: 1, backgroundColor: colors.background },
  formContent: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.m },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s,
  },
  formTitle: { ...typography.heading, fontSize: 18, flexShrink: 1 },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: colors.primarySoftest,
    borderRadius: radius.round,
    paddingVertical: 6,
    paddingRight: 12,
    paddingLeft: 8,
  },
  backLabel: { ...typography.small, color: colors.primary, fontWeight: '700' },
  selectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    backgroundColor: colors.background,
    borderRadius: radius.m,
    paddingVertical: 12,
    paddingHorizontal: spacing.m,
  },
  selectorLabel: { ...typography.small, fontWeight: '700', flexShrink: 0 },
  selectorValue: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '700',
    flex: 1,
    textAlign: 'right',
  },
  selectorPlaceholder: { color: colors.brownSoft, fontWeight: '400' },
  input: {
    backgroundColor: colors.background,
    borderRadius: radius.m,
    padding: spacing.m,
    minHeight: 80,
    textAlignVertical: 'top',
    color: colors.brown,
    fontSize: 15,
  },
  detailLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.s, paddingVertical: 2 },
  detailText: { ...typography.body, flexShrink: 1 },
  detailMuted: { ...typography.small, color: colors.brownSoft, fontStyle: 'italic' },
  detailNotes: { ...typography.body, marginTop: spacing.xs },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.s,
    borderRadius: radius.round,
    borderWidth: 1.5,
    borderColor: colors.danger,
    paddingVertical: spacing.s,
  },
  deleteText: { ...typography.body, color: colors.danger, fontWeight: '700' },
});
