import React, { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Icon from '../components/Icon';
import { Card, Field, PrimaryButton, ScreenHeader, SectionTitle, StatCard } from '../components/ui';
import { colors, radius, spacing, typography } from '../theme';
import { BLOOD_GROUPS } from '../data/content';
import {
  useAdminMode,
  useAppointments,
  useChild,
  useConsultations,
  useCrisisEntries,
  useHydration,
  useProfile,
  useVaccines,
  VACCINE_SEEDS,
} from '../store';
import { daysSinceLabel, formatDateShort } from '../utils/dates';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Profil'>;

/* Code d’accès à l’espace rédaction (administratrice). */
const ADMIN_CODE = '1234';

export default function ProfileScreen({ navigation }: Props) {
  const [profile, setProfile] = useProfile();
  const { isAdmin, setAdminMode } = useAdminMode();
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState(false);
  const { children, activeId, setActiveId, addChild, removeChild } = useChild();
  const [entries] = useCrisisEntries();
  const [consultations] = useConsultations();
  const [appointments] = useAppointments();
  const { map: vaccineMap } = useVaccines();
  const { today } = useHydration();
  const [draft, setDraft] = useState(profile);
  const [addChildOpen, setAddChildOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState('');
  const [newGroup, setNewGroup] = useState('SS');
  const [newPhone, setNewPhone] = useState('');
  const dirty = JSON.stringify(draft) !== JSON.stringify(profile);

  /* Quand on change d'enfant actif, le formulaire repart de son profil. */
  const [lastActiveId, setLastActiveId] = useState(activeId);
  if (lastActiveId !== activeId) {
    setLastActiveId(activeId);
    setDraft(profile);
  }

  const update = (patch: Partial<typeof draft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setProfile({ ...profile, photoUri: result.assets[0].uri });
    }
  };

  const save = () => {
    setProfile(draft);
    Alert.alert('Profil enregistré', 'Les informations ont été mises à jour.');
  };

  const unlockAdmin = () => {
    if (codeInput.trim() === ADMIN_CODE) {
      setAdminMode(true);
      setCodeInput('');
      setCodeError(false);
    } else {
      setCodeError(true);
    }
  };

  const submitAddChild = () => {
    if (!newName.trim()) return;
    addChild({
      name: newName.trim(),
      age: newAge.trim(),
      bloodGroup: newGroup,
      doctorPhone: newPhone.trim(),
    });
    setAddChildOpen(false);
    setNewName('');
    setNewAge('');
    setNewGroup('SS');
    setNewPhone('');
  };

  const confirmRemoveChild = (id: string, name: string) => {
    if (children.length <= 1) return;
    Alert.alert(
      'Supprimer cet enfant',
      `Le profil de ${name} et ses données seront supprimés. Continuer ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', style: 'destructive', onPress: () => removeChild(id) },
      ]
    );
  };

  const lastCrisis = entries.length
    ? [...entries].sort((a, b) => b.date.localeCompare(a.date))[0]
    : null;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <ScreenHeader title="Profil" onBack={() => navigation.goBack()} />

        {children.length > 0 ? (
          <Card>
            <SectionTitle icon="people">Mes enfants</SectionTitle>
            <View style={styles.childrenHint}>
              <Icon name="information-circle" size={14} color={colors.primary} />
              <Text style={styles.childrenHintText} numberOfLines={2}>
                Touchez un enfant pour voir et modifier son suivi
              </Text>
            </View>
            <View style={styles.childRow}>
              {children.map((child) => (
                <TouchableOpacity
                  key={child.id}
                  onPress={() => setActiveId(child.id)}
                  style={[styles.childItem, child.id === activeId && styles.childItemActive]}
                  activeOpacity={0.8}
                >
                  <View style={styles.childBubbleWrap}>
                    <View
                      style={[styles.childBubble, child.id === activeId && styles.childBubbleActive]}
                    >
                      {child.photoUri ? (
                        <Image source={{ uri: child.photoUri }} style={styles.childPhoto} />
                      ) : (
                        <Text style={styles.childInitial}>
                          {child.name ? child.name.charAt(0).toUpperCase() : '?'}
                        </Text>
                      )}
                    </View>
                    {child.id === activeId ? (
                      <View style={styles.childCheck}>
                        <Icon name="checkmark" size={10} color={colors.white} />
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.childNameSmall} numberOfLines={1}>
                    {child.name || 'Enfant'}
                  </Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                onPress={() => setAddChildOpen(true)}
                style={styles.childItem}
                activeOpacity={0.8}
              >
                <View style={styles.childBubbleWrap}>
                  <View style={[styles.childBubble, styles.childBubbleAdd]}>
                    <Icon name="add" size={24} color={colors.primary} />
                  </View>
                </View>
                <Text style={[styles.childNameSmall, styles.childNameAdd]} numberOfLines={1}>
                  Ajouter
                </Text>
              </TouchableOpacity>
            </View>
            {children.length > 1 ? (
              <TouchableOpacity
                style={styles.removeChildButton}
                onPress={() => confirmRemoveChild(activeId, profile.name)}
                activeOpacity={0.8}
              >
                <Icon name="trash-outline" size={16} color={colors.danger} />
                <Text style={styles.removeChildText} numberOfLines={1}>
                  Supprimer {profile.name || 'cet enfant'}
                </Text>
              </TouchableOpacity>
            ) : null}
          </Card>
        ) : null}

        <View style={styles.hero}>
          <TouchableOpacity style={styles.avatar} onPress={pickPhoto} activeOpacity={0.8}>
            {profile.photoUri ? (
              <Image source={{ uri: profile.photoUri }} style={styles.avatarPhoto} />
            ) : (
              <Icon name="person" size={40} color={colors.primary} />
            )}
            <View style={styles.avatarEditBadge}>
              <Icon name="camera" size={13} color={colors.white} />
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={pickPhoto} hitSlop={8}>
            <Text style={styles.changePhoto} numberOfLines={1}>
              {profile.photoUri ? 'Changer la photo' : 'Ajouter une photo'}
            </Text>
          </TouchableOpacity>
          <Text style={styles.name} numberOfLines={1}>
            {profile.name || 'Profil à compléter'}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {[profile.age, `Électrophorèse : ${profile.bloodGroup}`].filter(Boolean).join(' • ')}
          </Text>
        </View>

        <View style={styles.statsRow}>
          <StatCard value={entries.length} label="crises notées" icon="pulse" />
          <StatCard value={consultations.length} label="consultations" icon="clipboard-outline" />
          <StatCard value={today.glasses} label="verres aujourd'hui" icon="water" />
        </View>

        <Card>
          <SectionTitle icon="person">Informations de l’enfant</SectionTitle>

          <Field
            label="Prénom"
            value={draft.name}
            onChangeText={(name) => update({ name })}
            placeholder="Prénom"
          />

          <Field
            label="Âge"
            value={draft.age}
            onChangeText={(age) => update({ age })}
            placeholder="Ex : 5 ans"
          />

          <Text style={styles.groupLabel}>Électrophorèse de l’hémoglobine</Text>
          <View style={styles.chipRow}>
            {BLOOD_GROUPS.map((group) => (
              <Pressable
                key={group}
                onPress={() => update({ bloodGroup: group })}
                style={[styles.chip, draft.bloodGroup === group && styles.chipActive]}
              >
                <Text
                  style={[styles.chipText, draft.bloodGroup === group && styles.chipTextActive]}
                >
                  {group}
                </Text>
              </Pressable>
            ))}
          </View>

          <Field
            label="Téléphone du médecin"
            value={draft.doctorPhone}
            onChangeText={(doctorPhone) => update({ doctorPhone })}
            placeholder="Ex : 01 23 45 67 89"
            keyboardType="phone-pad"
          />

          <PrimaryButton
            label="Enregistrer"
            icon="save-outline"
            onPress={save}
            disabled={!dirty}
          />
        </Card>

        <Card>
          <SectionTitle icon="shield-checkmark">Vaccins</SectionTitle>
          {VACCINE_SEEDS.map((vaccine) => {
            const status = vaccineMap[vaccine.id] ?? { done: false };
            return (
              <View key={vaccine.id} style={styles.vaccineRow}>
                <Icon
                  name={status.done ? 'checkmark-circle' : 'ellipse-outline'}
                  size={18}
                  color={status.done ? colors.success : colors.brownSoft}
                />
                <View style={styles.vaccineInfo}>
                  <Text style={styles.vaccineAge} numberOfLines={1}>
                    {vaccine.age}
                  </Text>
                  <Text style={styles.vaccineName} numberOfLines={2}>
                    {vaccine.vaccines}
                  </Text>
                </View>
                <Text
                  style={status.done ? styles.vaccineDone : styles.vaccineTodo}
                  numberOfLines={1}
                >
                  {status.done && status.date
                    ? `Fait le ${formatDateShort(status.date)}`
                    : status.done
                      ? 'Fait'
                      : 'À prévoir'}
                </Text>
              </View>
            );
          })}
        </Card>

        <Card>
          <SectionTitle icon="stats-chart">Résumé du suivi</SectionTitle>
          <Text style={styles.summaryLine} numberOfLines={1}>
            {lastCrisis
              ? `Dernière crise : ${daysSinceLabel(lastCrisis.date)}`
              : 'Aucune crise notée pour le moment'}
          </Text>
          <Text style={styles.summaryLine} numberOfLines={1}>
            {appointments.filter((a) => !a.done).length} rendez-vous à venir
          </Text>
          <Text style={styles.summaryLine} numberOfLines={1}>
            {consultations.length} consultation{consultations.length > 1 ? 's' : ''} enregistrée
            {consultations.length > 1 ? 's' : ''}
          </Text>
        </Card>

        <Card>
          <SectionTitle icon="create">Espace rédaction</SectionTitle>
          {isAdmin ? (
            <>
              <Text style={styles.adminActiveText}>Mode rédaction activé</Text>
              <Text style={styles.adminHint}>
                Vous pouvez créer et modifier les articles et l’astuce du mois.
              </Text>
              <PrimaryButton
                label="Se déconnecter du mode rédaction"
                icon="log-out-outline"
                onPress={() => setAdminMode(false)}
              />
            </>
          ) : (
            <>
              <Text style={styles.adminHint}>
                Réservée à l’administratrice : saisissez le code pour gérer les articles et
                l’astuce du mois.
              </Text>
              <Field
                label="Code d’accès"
                value={codeInput}
                onChangeText={(value) => {
                  setCodeInput(value);
                  setCodeError(false);
                }}
                placeholder="Code à 4 chiffres"
                secureTextEntry
                keyboardType="number-pad"
              />
              {codeError ? (
                <Text style={styles.codeError}>Code incorrect, réessayez.</Text>
              ) : null}
              <PrimaryButton
                label="Déverrouiller"
                icon="lock-open"
                onPress={unlockAdmin}
                disabled={!codeInput.trim()}
              />
            </>
          )}
        </Card>

        <TouchableOpacity
          style={styles.legalCard}
          onPress={() => navigation.navigate('Legal')}
          activeOpacity={0.8}
        >
          <View style={styles.legalIcon}>
            <Icon name="document-text" size={20} color={colors.goldDeep} />
          </View>
          <View style={styles.legalInfo}>
            <Text style={styles.legalTitle} numberOfLines={1}>
              Politique de confidentialité
            </Text>
            <Text style={styles.legalSub} numberOfLines={1}>
              Conditions d’utilisation et numéros d’urgence
            </Text>
          </View>
          <Icon name="chevron-forward" size={18} color={colors.brownSoft} />
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerName}>MYR CARE</Text>
          <Text style={styles.footerTagline}>Prendre soin de soi, chaque jour</Text>
        </View>
      </ScrollView>

      <Modal visible={addChildOpen} animationType="slide" transparent={false}>
        <SafeAreaView style={styles.modalSafe} edges={['top', 'bottom']}>
          <ScrollView contentContainerStyle={styles.modalContent} bounces={false}>
            <ScreenHeader title="Ajouter un enfant" onBack={() => setAddChildOpen(false)} />
            <Field
              label="Prénom"
              value={newName}
              onChangeText={setNewName}
              placeholder="Prénom de l'enfant"
            />
            <Field
              label="Âge"
              value={newAge}
              onChangeText={setNewAge}
              placeholder="Ex : 3 ans"
            />
            <Text style={styles.groupLabel}>Électrophorèse de l’hémoglobine</Text>
            <View style={styles.chipRow}>
              {BLOOD_GROUPS.map((group) => (
                <Pressable
                  key={group}
                  onPress={() => setNewGroup(group)}
                  style={[styles.chip, newGroup === group && styles.chipActive]}
                >
                  <Text style={[styles.chipText, newGroup === group && styles.chipTextActive]}>
                    {group}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Field
              label="Téléphone du médecin (facultatif)"
              value={newPhone}
              onChangeText={setNewPhone}
              placeholder="Ex : 01 23 45 67 89"
              keyboardType="phone-pad"
            />
            <PrimaryButton
              label="Ajouter cet enfant"
              icon="add"
              onPress={submitAddChild}
              disabled={!newName.trim()}
            />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.m },
  hero: { alignItems: 'center', gap: 4 },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoftest,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.goldSoft,
    marginBottom: spacing.s,
  },
  avatarPhoto: { width: '100%', height: '100%', borderRadius: radius.round },
  avatarEditBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 26,
    height: 26,
    borderRadius: radius.round,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.card,
  },
  changePhoto: { ...typography.small, color: colors.primary, fontWeight: '700', marginBottom: spacing.s },
  name: { fontSize: 24, fontWeight: '800', color: colors.brown, maxWidth: '100%' },
  meta: { ...typography.body, textAlign: 'center' },
  statsRow: { flexDirection: 'row', gap: spacing.s },
  childrenHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoftest,
    borderRadius: radius.round,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginBottom: spacing.m,
  },
  childrenHintText: { ...typography.small, fontWeight: '600', flexShrink: 1 },
  childRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s },
  childItem: {
    width: 76,
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.background,
    borderRadius: radius.m,
    paddingVertical: spacing.s,
    paddingHorizontal: 6,
    borderWidth: 1.5,
    borderColor: colors.primarySoftest,
  },
  childItemActive: { backgroundColor: colors.goldLight, borderColor: colors.gold },
  childBubbleWrap: { position: 'relative' },
  childBubble: {
    width: 52,
    height: 52,
    borderRadius: radius.round,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.primarySoftest,
  },
  childBubbleActive: { borderColor: colors.gold },
  childBubbleAdd: { borderStyle: 'dashed' },
  childCheck: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 18,
    height: 18,
    borderRadius: radius.round,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.card,
  },
  childPhoto: { width: '100%', height: '100%', borderRadius: radius.round },
  childInitial: { fontSize: 20, fontWeight: '800', color: colors.primary },
  childNameSmall: { ...typography.small, fontWeight: '700', textAlign: 'center', maxWidth: '100%' },
  childNameAdd: { color: colors.primary },
  removeChildButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    alignSelf: 'flex-start',
    marginTop: spacing.m,
    paddingVertical: 6,
    paddingHorizontal: spacing.s,
    borderRadius: radius.m,
    backgroundColor: colors.primarySoftest,
  },
  removeChildText: { ...typography.small, color: colors.danger, fontWeight: '700' },
  legalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    borderWidth: 1,
    borderColor: colors.goldSoft,
  },
  legalIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.round,
    backgroundColor: colors.goldLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legalInfo: { flex: 1, flexShrink: 1, gap: 2 },
  legalTitle: { ...typography.body, fontWeight: '700' },
  legalSub: { ...typography.small, flexShrink: 1 },
  footer: { alignItems: 'center', gap: 2, marginTop: spacing.s },
  footerName: { fontSize: 16, fontWeight: '800', color: colors.gold, letterSpacing: 3 },
  footerTagline: { ...typography.small, fontStyle: 'italic' },
  modalSafe: { flex: 1, backgroundColor: colors.background },
  modalContent: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.s },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  sectionTitle: { ...typography.heading },
  groupLabel: { ...typography.small, fontWeight: '700', marginTop: spacing.xs },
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
  summaryLine: { ...typography.body },
  adminActiveText: { ...typography.body, fontWeight: '700', color: colors.success },
  adminHint: { ...typography.small, lineHeight: 19 },
  codeError: { ...typography.small, color: colors.danger, fontWeight: '700' },
  vaccineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    paddingVertical: 6,
  },
  vaccineInfo: { flex: 1, flexShrink: 1, gap: 1 },
  vaccineAge: { ...typography.small, fontWeight: '700', color: colors.primary },
  vaccineName: { ...typography.small },
  vaccineDone: { ...typography.small, color: colors.success, fontWeight: '700', flexShrink: 0 },
  vaccineTodo: { ...typography.small, color: colors.gold, fontWeight: '700', flexShrink: 0 },
});
