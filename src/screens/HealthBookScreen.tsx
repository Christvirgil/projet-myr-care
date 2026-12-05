import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';
import Icon from '../components/Icon';
import ProfileButton from '../components/ProfileButton';
import { Card, InfoLine, ScreenHeader, SectionTitle } from '../components/ui';
import { colors, radius, spacing, typography } from '../theme';
import {
  useAppointments,
  useConsultations,
  useCrisisEntries,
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
