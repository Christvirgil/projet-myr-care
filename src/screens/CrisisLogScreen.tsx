import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { colors, radius, spacing, typography } from '../theme';
import { CRISIS_TAGS, MOODS, PAIN_LABELS } from '../data/content';
import { useCrisisEntries, type CrisisEntry } from '../store';
import type { TabsParamList } from '../navigation';

type Props = BottomTabScreenProps<TabsParamList, 'Journal'>;

export default function CrisisLogScreen({ navigation }: Props) {
  const [entries, setEntries] = useCrisisEntries();
  const [pain, setPain] = useState(3);
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [mood, setMood] = useState('calme');

  const sorted = useMemo(
    () => [...entries].sort((a, b) => b.date.localeCompare(a.date)),
    [entries]
  );

  const toggleTag = (id: string) =>
    setTags((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));

  const save = () => {
    const entry: CrisisEntry = {
      id: `${Date.now()}`,
      date: new Date().toISOString(),
      pain,
      notes: notes.trim(),
      tags,
      mood,
    };
    setEntries([entry, ...entries]);
    setNotes('');
    setTags([]);
    setPain(3);
    setMood('calme');
    Alert.alert('Entrée enregistrée 💖', 'Le journal a été mis à jour.');
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) +
      ' • ' +
      d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  const renderEntry = ({ item }: { item: CrisisEntry }) => (
    <View style={styles.entryCard}>
      <View style={styles.entryHeader}>
        <Text style={styles.entryDate}>{formatDate(item.date)}</Text>
        <View style={styles.painBadge}>
          <Text style={styles.painBadgeText}>
            {item.pain}/10 — {PAIN_LABELS[item.pain]}
          </Text>
        </View>
      </View>
      {item.notes ? <Text style={styles.entryNotes}>{item.notes}</Text> : null}
      <View style={styles.tagRow}>
        {item.tags.map((id) => {
          const tag = CRISIS_TAGS.find((t) => t.id === id);
          return tag ? (
            <View key={id} style={styles.tagChip}>
              <Text style={styles.tagText}>
                {tag.emoji} {tag.label}
              </Text>
            </View>
          ) : null;
        })}
        {item.mood ? (
          <View style={styles.tagChip}>
            <Text style={styles.tagText}>
              {MOODS.find((m) => m.id === item.mood)?.emoji} {MOODS.find((m) => m.id === item.mood)?.label}
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={sorted}
        keyExtractor={(item) => item.id}
        renderItem={renderEntry}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>📔 Journal de crise</Text>
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Niveau de douleur</Text>
              <Text style={styles.painValue}>
                {pain}/10 — {PAIN_LABELS[pain]}
              </Text>
              <View style={styles.painButtons}>
                {Array.from({ length: 11 }, (_, i) => i).map((value) => (
                  <Pressable
                    key={value}
                    onPress={() => setPain(value)}
                    style={[styles.painButton, pain === value && styles.painButtonActive]}
                  >
                    <Text
                      style={[styles.painButtonText, pain === value && styles.painButtonTextActive]}
                    >
                      {value}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <View style={styles.painScale}>
                <Text style={styles.scaleText}>😊 Aucune</Text>
                <Text style={styles.scaleText}>😖 Urgence</Text>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Humeur de l’enfant</Text>
              <View style={styles.moodRow}>
                {MOODS.map((m) => (
                  <TouchableOpacity
                    key={m.id}
                    style={[styles.moodButton, mood === m.id && styles.moodButtonActive]}
                    onPress={() => setMood(m.id)}
                  >
                    <Text style={styles.moodEmoji}>{m.emoji}</Text>
                    <Text style={styles.moodLabel}>{m.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Ce qui a été fait</Text>
              <View style={styles.tagRow}>
                {CRISIS_TAGS.map((tag) => (
                  <TouchableOpacity
                    key={tag.id}
                    style={[styles.tagChip, tags.includes(tag.id) && styles.tagChipActive]}
                    onPress={() => toggleTag(tag.id)}
                  >
                    <Text style={[styles.tagText, tags.includes(tag.id) && styles.tagTextActive]}>
                      {tag.emoji} {tag.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TextInput
                style={styles.input}
                placeholder="Notes : douleurs, fièvre, ce qui a aidé…"
                placeholderTextColor={colors.brownSoft}
                multiline
                value={notes}
                onChangeText={setNotes}
              />
              <TouchableOpacity style={styles.saveButton} onPress={save} activeOpacity={0.8}>
                <Text style={styles.saveButtonText}>💾 Enregistrer l’entrée</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.historyTitle}>Historique ({sorted.length})</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Aucune crise notée pour le moment 🌸</Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  listContent: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.m },
  header: { gap: spacing.m },
  title: { fontSize: 24, fontWeight: '800', color: colors.brown },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  sectionTitle: { ...typography.heading },
  painValue: { fontSize: 22, fontWeight: '800', color: colors.primary },
  painButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  painButton: {
    width: 34,
    height: 34,
    borderRadius: radius.round,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  painButtonActive: { backgroundColor: colors.primary },
  painButtonText: { color: colors.brown, fontWeight: '700' },
  painButtonTextActive: { color: colors.white },
  painScale: { flexDirection: 'row', justifyContent: 'space-between' },
  scaleText: { ...typography.small },
  moodRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.s },
  moodButton: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.m,
    paddingVertical: spacing.s,
    alignItems: 'center',
    gap: 2,
  },
  moodButtonActive: { backgroundColor: colors.primarySoftest, borderWidth: 2, borderColor: colors.primary },
  moodEmoji: { fontSize: 24 },
  moodLabel: { ...typography.small },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s },
  tagChip: {
    backgroundColor: colors.background,
    borderRadius: radius.round,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.primarySoftest,
  },
  tagChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tagText: { ...typography.small, fontWeight: '600' },
  tagTextActive: { color: colors.white },
  input: {
    backgroundColor: colors.background,
    borderRadius: radius.m,
    padding: spacing.m,
    minHeight: 90,
    textAlignVertical: 'top',
    color: colors.brown,
    fontSize: 15,
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.round,
    paddingVertical: spacing.m,
    alignItems: 'center',
  },
  saveButtonText: { color: colors.white, fontWeight: '800', fontSize: 16 },
  historyTitle: { ...typography.heading, marginTop: spacing.s },
  entryCard: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
    marginBottom: spacing.m,
  },
  entryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  entryDate: { ...typography.small, flex: 1 },
  painBadge: {
    backgroundColor: colors.primarySoftest,
    borderRadius: radius.round,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  painBadgeText: { color: colors.primary, fontWeight: '800', fontSize: 12 },
  entryNotes: { ...typography.body },
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: { ...typography.body },
});
