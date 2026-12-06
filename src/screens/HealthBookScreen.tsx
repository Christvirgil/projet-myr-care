import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';
import Icon from '../components/Icon';
import ProfileButton from '../components/ProfileButton';
import { Card, Field, GhostButton, InfoLine, PrimaryButton, ScreenHeader, SectionTitle } from '../components/ui';
import { colors, radius, spacing, typography } from '../theme';
import {
  newId,
  useAppointments,
  useConsultations,
  useCrisisEntries,
  useMedical,
  useProfile,
  useTreatments,
  useVaccines,
  VACCINE_SEEDS,
} from '../store';
import { daysSinceLabel, formatDateShort } from '../utils/dates';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'HealthBook'>;

type HubLink = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  route: keyof RootStackParamList;
  badge: string;
  color: string;
};

export default function HealthBookScreen({ navigation }: Props) {
  const [profile] = useProfile();
  const [entries] = useCrisisEntries();
  const [appointments] = useAppointments();
  const [consultations] = useConsultations();
  const [treatments] = useTreatments();
  const { map } = useVaccines();

  const vaccinesDone = VACCINE_SEEDS.filter((v) => map[v.id]?.done).length;

  /* Suivi sanguin & croissance */
  const [medical, setMedical, medicalReady] = useMedical();
  const [showTransfForm, setShowTransfForm] = useState(false);
  const [transfDate, setTransfDate] = useState('');
  const [transfPlace, setTransfPlace] = useState('');
  const [showHemoForm, setShowHemoForm] = useState(false);
  const [hemoDate, setHemoDate] = useState('');
  const [hemoValue, setHemoValue] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [mesuresDate, setMesuresDate] = useState('');

  /* Pré-remplit les mesures quand les données sont chargées (sans effet). */
  const [mesuresLoaded, setMesuresLoaded] = useState(false);
  if (medicalReady && !mesuresLoaded) {
    setMesuresLoaded(true);
    setWeightKg(medical.weightKg);
    setHeightCm(medical.heightCm);
    setMesuresDate(medical.mesuresDate);
  }

  const transfusions = useMemo(
    () => [...medical.transfusions].sort((a, b) => b.date.localeCompare(a.date)),
    [medical.transfusions]
  );
  const hemoglobines = useMemo(
    () => [...medical.hemoglobines].sort((a, b) => b.date.localeCompare(a.date)),
    [medical.hemoglobines]
  );
  const lastHemo = hemoglobines[0] ?? null;

  const addTransfusion = () => {
    if (!transfDate.trim() || !transfPlace.trim()) return;
    setMedical({
      ...medical,
      transfusions: [
        ...medical.transfusions,
        { id: newId(), date: transfDate.trim(), place: transfPlace.trim() },
      ],
    });
    setTransfDate('');
    setTransfPlace('');
    setShowTransfForm(false);
  };

  const removeTransfusion = (id: string) =>
    setMedical({ ...medical, transfusions: medical.transfusions.filter((t) => t.id !== id) });

  const addHemoglobin = () => {
    if (!hemoDate.trim() || !hemoValue.trim()) return;
    setMedical({
      ...medical,
      hemoglobines: [
        ...medical.hemoglobines,
        { id: newId(), date: hemoDate.trim(), value: hemoValue.trim() },
      ],
    });
    setHemoDate('');
    setHemoValue('');
    setShowHemoForm(false);
  };

  const removeHemoglobin = (id: string) =>
    setMedical({ ...medical, hemoglobines: medical.hemoglobines.filter((h) => h.id !== id) });

  const saveMeasures = () =>
    setMedical({
      ...medical,
      weightKg: weightKg.trim(),
      heightCm: heightCm.trim(),
      mesuresDate: mesuresDate.trim(),
    });

  const lastCrisis = entries.length
    ? [...entries].sort((a, b) => b.date.localeCompare(a.date))[0]
    : null;
  const activeTreatments = treatments.filter((t) => t.active).length;
  const upcoming = appointments.filter((a) => !a.done).length;

  const links: HubLink[] = [
    {
      icon: 'shield-checkmark',
      title: 'Vaccins',
      subtitle: `${vaccinesDone} sur ${VACCINE_SEEDS.length} faits`,
      route: 'Vaccines',
      badge: 'shield-checkmark',
      color: colors.success,
    },
    {
      icon: 'calendar',
      title: 'Rendez-vous',
      subtitle: upcoming ? `${upcoming} à venir` : 'Aucun prévu',
      route: 'Appointments',
      badge: 'calendar',
      color: colors.primary,
    },
    {
      icon: 'clipboard',
      title: 'Consultations',
      subtitle: `${consultations.length} enregistrée${consultations.length > 1 ? 's' : ''}`,
      route: 'Consultations',
      badge: 'clipboard',
      color: colors.gold,
    },
    {
      icon: 'medical',
      title: 'Traitements',
      subtitle: `${activeTreatments} en cours`,
      route: 'Treatments',
      badge: 'medical',
      color: colors.primary,
    },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <ScreenHeader title="Carnet de santé" onBack={() => navigation.goBack()}  right={<ProfileButton size={34} />} />

        <Card>
          <SectionTitle icon="person">Identité</SectionTitle>
          <InfoLine icon="person-outline" label="Prénom" value={profile.name || 'à compléter'} />
          <InfoLine icon="calendar-outline" label="Âge" value={profile.age || 'à compléter'} />
          <InfoLine
            icon="water-outline"
            label="Électrophorèse de l’hémoglobine"
            value={profile.bloodGroup || 'à compléter'}
          />
          <InfoLine
            icon="medical-outline"
            label="Médecin"
            value={profile.doctorPhone || 'à compléter dans le profil'}
          />
        </Card>

        <Card>
          <SectionTitle icon="pulse">Suivi</SectionTitle>
          <InfoLine
            icon="pulse-outline"
            label="Dernière crise"
            value={lastCrisis ? daysSinceLabel(lastCrisis.date) : 'aucune notée'}
          />
          <InfoLine
            icon="calendar-outline"
            label="Dernière consultation"
            value={
              consultations.length
                ? formatDateShort(
                    [...consultations].sort((a, b) => b.date.localeCompare(a.date))[0].date
                  )
                : 'aucune'
            }
          />
        </Card>

        <Card>
          <SectionTitle icon="medkit">Suivi sanguin &amp; croissance</SectionTitle>

          <Text style={styles.medSubTitle}>Dernières transfusions</Text>
          {transfusions.length ? (
            <View style={styles.medList}>
              {transfusions.map((t) => (
                <View key={t.id} style={styles.medRow}>
                  <View style={styles.medRowInfo}>
                    <Text style={styles.medRowMain}>{formatDateShort(t.date)}</Text>
                    <Text style={styles.medRowText} numberOfLines={1}>
                      {t.place}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.medDelete}
                    onPress={() => removeTransfusion(t.id)}
                    hitSlop={8}
                  >
                    <Icon name="trash-outline" size={16} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.medEmpty}>Aucune transfusion enregistrée</Text>
          )}
          {showTransfForm ? (
            <View style={styles.medForm}>
              <Field
                label="Date (AAAA-MM-JJ)"
                value={transfDate}
                onChangeText={setTransfDate}
                placeholder="2025-01-15"
                autoCapitalize="none"
              />
              <Field
                label="Lieu"
                value={transfPlace}
                onChangeText={setTransfPlace}
                placeholder="CHU de…"
              />
              <PrimaryButton label="Valider" icon="checkmark" onPress={addTransfusion} />
            </View>
          ) : (
            <GhostButton
              label="Ajouter une transfusion"
              icon="add"
              onPress={() => setShowTransfForm(true)}
            />
          )}

          <Text style={styles.medSubTitle}>Taux d’hémoglobine</Text>
          {lastHemo ? (
            <View style={styles.hemoLast}>
              <Text style={styles.hemoValue} numberOfLines={1}>
                {lastHemo.value}
              </Text>
              <Text style={styles.hemoUnit}>g/dL</Text>
              <Text style={styles.hemoDate}>({formatDateShort(lastHemo.date)})</Text>
            </View>
          ) : null}
          {hemoglobines.length ? (
            <View style={styles.medList}>
              {hemoglobines.map((h) => (
                <View key={h.id} style={styles.medRow}>
                  <Text style={styles.medRowMain} numberOfLines={1}>
                    {formatDateShort(h.date)} — {h.value} g/dL
                  </Text>
                  <TouchableOpacity
                    style={styles.medDelete}
                    onPress={() => removeHemoglobin(h.id)}
                    hitSlop={8}
                  >
                    <Icon name="trash-outline" size={16} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.medEmpty}>Aucun taux enregistré</Text>
          )}
          {showHemoForm ? (
            <View style={styles.medForm}>
              <Field
                label="Date (AAAA-MM-JJ)"
                value={hemoDate}
                onChangeText={setHemoDate}
                placeholder="2025-01-15"
                autoCapitalize="none"
              />
              <Field
                label="Taux (g/dL)"
                value={hemoValue}
                onChangeText={setHemoValue}
                placeholder="8,4"
                keyboardType="decimal-pad"
              />
              <PrimaryButton label="Valider" icon="checkmark" onPress={addHemoglobin} />
            </View>
          ) : (
            <GhostButton label="Ajouter un taux" icon="add" onPress={() => setShowHemoForm(true)} />
          )}

          <Text style={styles.medSubTitle}>Poids et taille</Text>
          {medical.weightKg || medical.heightCm ? (
            <Text style={styles.medSummary}>
              Poids : {medical.weightKg} kg • Taille : {medical.heightCm} cm
              {medical.mesuresDate ? ` (le ${formatDateShort(medical.mesuresDate)})` : ''}
            </Text>
          ) : null}
          <View style={styles.medForm}>
            <Field
              label="Poids (kg)"
              value={weightKg}
              onChangeText={setWeightKg}
              placeholder="23,5"
              keyboardType="decimal-pad"
            />
            <Field
              label="Taille (cm)"
              value={heightCm}
              onChangeText={setHeightCm}
              placeholder="118"
              keyboardType="decimal-pad"
            />
            <Field
              label="Date de mesure (AAAA-MM-JJ)"
              value={mesuresDate}
              onChangeText={setMesuresDate}
              placeholder="2025-01-15"
              autoCapitalize="none"
            />
            <PrimaryButton label="Enregistrer" icon="checkmark" onPress={saveMeasures} />
          </View>
        </Card>

        {links.map((link) => (
          <TouchableOpacity
            key={link.title}
            style={styles.hubCard}
            onPress={() => navigation.navigate(link.route)}
            activeOpacity={0.8}
          >
            <View style={[styles.hubIcon, { backgroundColor: `${link.color}1A` }]}>
              <Icon name={link.icon} size={22} color={link.color} />
            </View>
            <View style={styles.hubInfo}>
              <Text style={styles.hubTitle} numberOfLines={1}>
                {link.title}
              </Text>
              <Text style={styles.hubSubtitle} numberOfLines={1}>
                {link.subtitle}
              </Text>
            </View>
            <Icon name="chevron-forward" size={20} color={colors.brownSoft} />
          </TouchableOpacity>
        ))}

        <View style={styles.tipCard}>
          <Icon name="information-circle" size={20} color={colors.gold} />
          <Text style={styles.tipText} numberOfLines={3}>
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
  hubCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    borderWidth: 1,
    borderColor: colors.primarySoftest,
  },
  hubIcon: {
    width: 46,
    height: 46,
    borderRadius: radius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hubInfo: { flex: 1, flexShrink: 1, gap: 2 },
  hubTitle: { ...typography.heading, fontSize: 16 },
  hubSubtitle: { ...typography.small },
  medSubTitle: {
    ...typography.heading,
    fontSize: 14,
    marginTop: spacing.s,
  },
  medList: { gap: spacing.s, marginTop: spacing.xs },
  medRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    backgroundColor: colors.primarySoftest,
    borderRadius: radius.m,
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
  },
  medRowInfo: { flex: 1, flexShrink: 1, gap: 1 },
  medRowMain: { ...typography.body, flexShrink: 1 },
  medRowText: { ...typography.small, color: colors.brownSoft },
  medDelete: { padding: spacing.xs },
  medEmpty: { ...typography.small, color: colors.brownSoft, marginTop: spacing.xs },
  medForm: { gap: spacing.s, marginTop: spacing.s },
  hemoLast: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  hemoValue: { ...typography.heading, fontSize: 30, color: colors.primary },
  hemoUnit: { ...typography.body, color: colors.brownSoft },
  hemoDate: { ...typography.small, color: colors.brownSoft },
  medSummary: {
    ...typography.body,
    color: colors.brownSoft,
    marginTop: spacing.xs,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    backgroundColor: colors.goldSoft,
    borderRadius: radius.l,
    padding: spacing.m,
  },
  tipText: { ...typography.body, lineHeight: 22, flex: 1, flexShrink: 1 },
});
