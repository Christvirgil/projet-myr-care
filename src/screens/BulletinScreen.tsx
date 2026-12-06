import React, { useState } from 'react';
import { Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Icon from '../components/Icon';
import ProfileButton from '../components/ProfileButton';
import { colors, radius, spacing, typography } from '../theme';
import { BULLETIN } from '../data/content';
import { useAdminMode, useAstuce } from '../store';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Bulletin'>;

export default function BulletinScreen(_props: Props) {
  const [customAstuce, setCustomAstuce] = useAstuce();
  const { isAdmin } = useAdminMode();
  /* L’astuce personnalisée remplace celle du bulletin tant qu’elle existe. */
  const astuce = customAstuce ?? BULLETIN.astuce;

  const [editorOpen, setEditorOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftText, setDraftText] = useState('');

  const openEditor = () => {
    setDraftTitle(astuce.title);
    setDraftText(astuce.text);
    setEditorOpen(true);
  };

  const saveAstuce = () => {
    if (!draftTitle.trim() || !draftText.trim()) return;
    setCustomAstuce({ title: draftTitle.trim(), text: draftText.trim() });
    setEditorOpen(false);
  };
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <LinearGradient colors={[colors.primarySoftest, colors.background]} style={StyleSheet.absoluteFill} />
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        {/* Masthead */}
        <View style={styles.mastheadRow}>
          <Text style={styles.mastheadTitle}>Bulletin d’info</Text>
          <Text style={styles.mastheadSubtitle}>{BULLETIN.community}</Text>
          <Text style={styles.mastheadMeta}>
            {BULLETIN.number} • {BULLETIN.date}
          </Text>
          <View style={styles.rule} />
        </View>
        <View style={styles.mastheadProfile}>
          <ProfileButton size={36} />
        </View>

        {/* Édito */}
        <View style={styles.editoCard}>
          <Text style={styles.editoTitle}>{BULLETIN.edito.title}</Text>
          {BULLETIN.edito.paragraphs.map((paragraph, index) => (
            <Text key={index} style={styles.editoParagraph}>
              {paragraph}
            </Text>
          ))}
        </View>

        {/* Rubriques */}
        {BULLETIN.rubriques.map((rubrique) => (
          <View key={rubrique.title} style={styles.card}>
            <View style={styles.rubriqueHeader}>
              <View style={styles.badge}>
                <Icon name={rubrique.icon} size={18} color={colors.primary} />
              </View>
              <Text style={styles.rubriqueTitle}>{rubrique.title}</Text>
            </View>
            <Text style={styles.rubriqueText}>{rubrique.text}</Text>
          </View>
        ))}

        {/* Astuce */}
        <View style={styles.astuceCard}>
          <View style={styles.rubriqueHeader}>
            <View style={styles.badgeGold}>
              <Icon name="bulb" size={18} color={colors.goldDeep} />
            </View>
            <Text style={styles.rubriqueTitle}>{astuce.title}</Text>
          </View>
          <Text style={styles.rubriqueText}>{astuce.text}</Text>
          {isAdmin ? (
            <View style={styles.astuceActions}>
              <TouchableOpacity
                style={styles.astuceLink}
                activeOpacity={0.8}
                onPress={openEditor}
              >
                <Icon name="create" size={14} color={colors.goldDeep} />
                <Text style={styles.astuceLinkText}>Modifier l’astuce du mois</Text>
              </TouchableOpacity>
              {customAstuce ? (
                <TouchableOpacity
                  style={styles.astuceLink}
                  activeOpacity={0.8}
                  onPress={() => setCustomAstuce(null)}
                >
                  <Icon name="refresh" size={14} color={colors.brownSoft} />
                  <Text style={styles.astuceLinkReset}>Revenir à l’astuce d’origine</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}
        </View>

        {/* Agenda */}
        <View style={styles.card}>
          <View style={styles.rubriqueHeader}>
            <View style={styles.badge}>
              <Icon name="calendar" size={18} color={colors.primary} />
            </View>
            <Text style={styles.rubriqueTitle}>L’agenda</Text>
          </View>
          {BULLETIN.agenda.map((entry, index) => (
            <View
              key={entry.label}
              style={[styles.agendaRow, index > 0 && styles.agendaDivider]}
            >
              <View style={styles.agendaChip}>
                <Text style={styles.agendaDate}>{entry.date}</Text>
              </View>
              <Text style={styles.agendaLabel}>{entry.label}</Text>
            </View>
          ))}
        </View>

        {/* Contact */}
        <View style={styles.card}>
          <Text style={styles.contactTitle}>{BULLETIN.contact.title}</Text>
          <View style={styles.logoWrapper}>
            <Image
              source={require('../../assets/association-ev.jpg')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.contactText}>{BULLETIN.contact.text}</Text>
        </View>
      </ScrollView>

      <Modal visible={editorOpen} animationType="slide" transparent={false}>
        <SafeAreaView style={styles.editorSafe} edges={['top', 'bottom']}>
          <ScrollView contentContainerStyle={styles.editorContent} bounces={false}>
            <TouchableOpacity
              style={styles.backButton}
              activeOpacity={0.8}
              onPress={() => setEditorOpen(false)}
            >
              <Icon name="arrow-back" size={18} color={colors.goldDeep} />
              <Text style={styles.backLabel}>Modifier l’astuce du mois</Text>
            </TouchableOpacity>

            <Text style={styles.editorLabel}>Titre</Text>
            <TextInput
              style={styles.editorInput}
              value={draftTitle}
              onChangeText={setDraftTitle}
              placeholder="Titre de l’astuce"
              placeholderTextColor={colors.brownSoft}
            />

            <Text style={styles.editorLabel}>Texte</Text>
            <TextInput
              style={[styles.editorInput, styles.editorInputMultiline]}
              value={draftText}
              onChangeText={setDraftText}
              placeholder="L’astuce à partager avec les mamans"
              placeholderTextColor={colors.brownSoft}
              multiline
              textAlignVertical="top"
            />

            <TouchableOpacity
              style={[styles.validateButton, (!draftTitle.trim() || !draftText.trim()) && styles.validateDisabled]}
              activeOpacity={0.8}
              onPress={saveAstuce}
              disabled={!draftTitle.trim() || !draftText.trim()}
            >
              <Icon name="checkmark" size={18} color={colors.white} />
              <Text style={styles.validateText}>Valider</Text>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.m },
  mastheadRow: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: spacing.s,
  },
  mastheadProfile: { position: 'absolute', top: spacing.s, right: spacing.m },
  mastheadTitle: { fontSize: 28, fontWeight: '800', color: colors.brown, letterSpacing: 1 },
  mastheadSubtitle: { ...typography.small, fontWeight: '700', color: colors.goldDeep, textAlign: 'center' },
  mastheadMeta: { ...typography.small, color: colors.brownSoft, textAlign: 'center' },
  rule: {
    width: 130,
    height: 3,
    borderRadius: radius.round,
    backgroundColor: colors.gold,
    marginTop: spacing.xs,
  },
  editoCard: {
    backgroundColor: colors.primarySoftest,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  editoTitle: { ...typography.heading, fontSize: 20 },
  editoParagraph: { ...typography.body, lineHeight: 22 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  rubriqueHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.s },
  badge: {
    width: 36,
    height: 36,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoftest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeGold: {
    width: 36,
    height: 36,
    borderRadius: radius.round,
    backgroundColor: colors.goldLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rubriqueTitle: { ...typography.heading, flexShrink: 1 },
  rubriqueText: { ...typography.body, lineHeight: 22 },
  astuceCard: {
    backgroundColor: colors.goldSoft,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  agendaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    paddingVertical: spacing.s,
  },
  agendaDivider: { borderTopWidth: 1, borderTopColor: colors.primarySoftest },
  agendaChip: {
    backgroundColor: colors.primarySoftest,
    borderRadius: radius.round,
    paddingVertical: 6,
    paddingHorizontal: spacing.s,
    flexShrink: 0,
  },
  agendaDate: {
    ...typography.small,
    fontWeight: '800',
    color: colors.primary,
    textAlign: 'center',
  },
  agendaLabel: { ...typography.body, flex: 1, flexShrink: 1, lineHeight: 22 },
  contactTitle: { ...typography.heading, fontSize: 16, textAlign: 'center' },
  logoWrapper: {
    width: '100%',
    backgroundColor: colors.white,
    borderRadius: radius.m,
    padding: spacing.s,
  },
  logo: { width: '100%', height: 90 },
  contactText: { ...typography.small, textAlign: 'center' },
  astuceActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s,
    borderTopWidth: 1,
    borderTopColor: colors.goldLight,
    paddingTop: spacing.s,
  },
  astuceLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.goldLight,
    borderRadius: radius.round,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  astuceLinkText: { ...typography.small, color: colors.goldDeep, fontWeight: '700' },
  astuceLinkReset: { ...typography.small, color: colors.brownSoft, fontWeight: '700' },
  editorSafe: { flex: 1, backgroundColor: colors.background },
  editorContent: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.s },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    backgroundColor: colors.goldLight,
    borderRadius: radius.round,
    paddingVertical: 6,
    paddingRight: 14,
    paddingLeft: 10,
  },
  backLabel: { ...typography.small, color: colors.goldDeep, fontWeight: '700' },
  editorLabel: { ...typography.small, fontWeight: '700', marginTop: spacing.xs },
  editorInput: {
    backgroundColor: colors.card,
    borderRadius: radius.m,
    borderWidth: 1,
    borderColor: colors.goldLight,
    paddingHorizontal: spacing.m,
    paddingVertical: 10,
    ...typography.body,
  },
  editorInputMultiline: { minHeight: 140, textAlignVertical: 'top' },
  validateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.s,
    backgroundColor: colors.goldDeep,
    borderRadius: radius.round,
    paddingVertical: 14,
    marginTop: spacing.m,
  },
  validateDisabled: { opacity: 0.5 },
  validateText: { ...typography.body, color: colors.white, fontWeight: '700' },
});
