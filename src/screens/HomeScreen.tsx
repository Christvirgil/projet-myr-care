import React from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import Icon from '../components/Icon';
import ProfileButton from '../components/ProfileButton';
import { colors, gradients, radius, spacing, typography } from '../theme';
import {
  APP_NAME,
  HYDRATION_GLASS_ML,
  HYDRATION_GOAL_ML,
} from '../data/content';
import {
  useAppointments,
  useChild,
  useCrisisEntries,
  useHydration,
  useTreatments,
} from '../store';
import { daysSinceLabel, formatDateShort, greeting } from '../utils/dates';
import type { TabsParamList } from '../navigation';

type Props = BottomTabScreenProps<TabsParamList, 'Accueil'>;

const NOW = Date.now();

export default function HomeScreen({ navigation }: Props) {
  const { children, activeId, setActiveId } = useChild();
  const { today } = useHydration();
  const [entries] = useCrisisEntries();
  const [appointments] = useAppointments();
  const [treatments] = useTreatments();

  const ml = today.glasses * HYDRATION_GLASS_ML;
  const percent = Math.min(100, Math.round((ml / HYDRATION_GOAL_ML) * 100));

  const lastCrisis = entries.length
    ? [...entries].sort((a, b) => b.date.localeCompare(a.date))[0]
    : null;

  const nextAppointment = appointments
    .filter((a) => !a.done && new Date(`${a.date}T${a.time || '00:00'}`).getTime() >= NOW)
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))[0];

  const activeTreatments = treatments.filter((t) => t.active);

  /* Prochaine prise de médicaments aujourd'hui, parmi les heures saisies. */
  const allTimes = activeTreatments
    .flatMap((t) => t.times)
    .filter((t) => /^\d{2}:\d{2}$/.test(t))
    .sort();
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const nextDose = allTimes.find((time) => {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m >= nowMinutes;
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <View style={styles.header}>
          <Image source={require('../../assets/logo-myr-care.jpg')} style={styles.logo} />
          <Text style={styles.appName} numberOfLines={1}>
            {APP_NAME}
          </Text>
          <Icon name="heart-outline" size={24} color={colors.gold} />
          <ProfileButton />
        </View>

        <LinearGradient colors={[...gradients.hero]} style={styles.heroCard}>
          <Text style={styles.heroTitle}>
            {greeting()} Mamans Guerrières
          </Text>
          <Text style={styles.heroSub} numberOfLines={2}>
            Nous sommes là pour lutter contre la drépanocytose
          </Text>
        </LinearGradient>

        {children.length > 1 ? (
          <View style={styles.childSwitcher}>
            {children.map((child) => (
              <TouchableOpacity
                key={child.id}
                onPress={() => setActiveId(child.id)}
                style={[
                  styles.childChip,
                  child.id === activeId && styles.childChipActive,
                ]}
                activeOpacity={0.8}
              >
                {child.photoUri ? (
                  <Image source={{ uri: child.photoUri }} style={styles.childChipPhoto} />
                ) : (
                  <View style={styles.childChipAvatar}>
                    <Text style={styles.childChipInitial}>
                      {child.name ? child.name.charAt(0).toUpperCase() : '?'}
                    </Text>
                  </View>
                )}
                <Text
                  style={[styles.childChipName, child.id === activeId && styles.childChipNameActive]}
                  numberOfLines={1}
                >
                  {child.name || 'Enfant'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        <View style={styles.crisisPill}>
          <Icon name="shield-checkmark" size={18} color={colors.goldDeep} />
          <Text style={styles.crisisText}>
            {lastCrisis
              ? `Dernière crise : ${daysSinceLabel(lastCrisis.date)}`
              : 'Aucune crise notée pour le moment'}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Priorités du jour</Text>

        <TouchableOpacity
          style={styles.priorityCard}
          onPress={() => navigation.getParent()?.navigate('Hydration')}
          activeOpacity={0.8}
        >
          <View style={[styles.priorityIcon, { backgroundColor: colors.primarySoftest }]}>
            <Icon name="water" size={22} color={colors.primary} />
          </View>
          <View style={styles.priorityInfo}>
            <Text style={styles.priorityTitle} numberOfLines={1}>
              Hydratation
            </Text>
            <Text style={styles.priorityText} numberOfLines={1}>
              {today.glasses > 0
                ? `${today.glasses} verre${today.glasses > 1 ? 's' : ''} • ${ml}/${HYDRATION_GOAL_ML} ml (${percent}%)`
                : 'Aucun verre noté pour le moment'}
            </Text>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${percent}%` }]} />
            </View>
          </View>
          <Icon name="chevron-forward" size={18} color={colors.brownSoft} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.priorityCard}
          onPress={() => navigation.getParent()?.navigate('Treatments')}
          activeOpacity={0.8}
        >
          <View style={[styles.priorityIcon, { backgroundColor: colors.goldLight }]}>
            <Icon name="medical" size={22} color={colors.goldDeep} />
          </View>
          <View style={styles.priorityInfo}>
            <Text style={styles.priorityTitle} numberOfLines={1}>
              Traitements
            </Text>
            <Text style={styles.priorityText} numberOfLines={1}>
              {activeTreatments.length === 0
                ? 'Aucun traitement en cours'
                : nextDose
                  ? `Prochaine prise à ${nextDose}`
                  : 'Prises de la journée terminées'}
            </Text>
          </View>
          <Icon name="chevron-forward" size={18} color={colors.brownSoft} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.priorityCard}
          onPress={() => navigation.getParent()?.navigate('Appointments')}
          activeOpacity={0.8}
        >
          <View style={[styles.priorityIcon, { backgroundColor: colors.primarySoftest }]}>
            <Icon name="calendar" size={22} color={colors.primary} />
          </View>
          <View style={styles.priorityInfo}>
            <Text style={styles.priorityTitle} numberOfLines={1}>
              Rendez-vous
            </Text>
            <Text style={styles.priorityText} numberOfLines={1}>
              {nextAppointment
                ? `${formatDateShort(nextAppointment.date)}${
                    nextAppointment.time ? ` à ${nextAppointment.time}` : ''
                  }${nextAppointment.reason ? ` — ${nextAppointment.reason}` : ''}`
                : 'Aucun rendez-vous à venir'}
            </Text>
          </View>
          <Icon name="chevron-forward" size={18} color={colors.brownSoft} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('Journal')}
          activeOpacity={0.85}
          style={styles.crisisButtonWrap}
        >
          <LinearGradient colors={[...gradients.goldButton]} style={styles.crisisButton}>
            <Icon name="pulse" size={20} color={colors.white} />
            <Text style={styles.crisisButtonText}>Noter une crise</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.secondaryRow}>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation.getParent()?.navigate('HealthBook')}
            activeOpacity={0.8}
          >
            <Icon name="book" size={16} color={colors.goldDeep} />
            <Text style={styles.secondaryLabel} numberOfLines={1}>
              Carnet de santé
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation.navigate('Ressources')}
            activeOpacity={0.8}
          >
            <Icon name="people" size={16} color={colors.goldDeep} />
            <Text style={styles.secondaryLabel} numberOfLines={1}>
              Famille MYR CARE
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation.getParent()?.navigate('Vaccines')}
            activeOpacity={0.8}
          >
            <Icon name="medkit" size={16} color={colors.goldDeep} />
            <Text style={styles.secondaryLabel} numberOfLines={1}>
              Conseils Docteur
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.bulletinTeaser}
          onPress={() => navigation.getParent()?.navigate('Bulletin')}
          activeOpacity={0.85}
        >
          <Icon name="newspaper" size={18} color={colors.goldDeep} />
          <Text style={styles.bulletinTeaserText} numberOfLines={1}>
            Bulletin d’info des Mamans Guerrières
          </Text>
          <Icon name="chevron-forward" size={16} color={colors.brownSoft} />
        </TouchableOpacity>

        <Text style={styles.quote} numberOfLines={2}>
          « Nous sommes avec vous à chaque étape »
        </Text>
        <Text style={styles.quoteSmall} numberOfLines={2}>
          Une maladie, tous les continents, une seule famille
        </Text>
      </ScrollView>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.m, flexGrow: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.s, paddingHorizontal: spacing.xs },
  childSwitcher: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s },
  childChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.card,
    borderRadius: radius.round,
    paddingVertical: 4,
    paddingRight: spacing.m,
    paddingLeft: 4,
    borderWidth: 2,
    borderColor: colors.primarySoftest,
  },
  childChipActive: { borderColor: colors.gold },
  childChipAvatar: {
    width: 32,
    height: 32,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  childChipPhoto: { width: 32, height: 32, borderRadius: radius.round },
  childChipInitial: { fontSize: 14, fontWeight: '800', color: colors.brown },
  childChipName: { ...typography.small, fontWeight: '700', maxWidth: 90 },
  childChipNameActive: { color: colors.goldDeep },
  logo: { width: 42, height: 42, borderRadius: radius.round },
  appName: {
    flex: 1,
    fontSize: 24,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 3,
  },
  heroCard: {
    borderRadius: radius.l,
    padding: spacing.l,
    gap: 4,
    alignItems: 'center',
  },
  heroTitle: { fontSize: 22, fontWeight: '800', color: colors.white },
  heroSub: { fontSize: 14, color: colors.white, opacity: 0.95, textAlign: 'center' },
  sectionTitle: { ...typography.heading, fontSize: 18, marginTop: spacing.xs },
  priorityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    borderWidth: 1,
    borderColor: colors.primarySoftest,
  },
  priorityIcon: {
    width: 46,
    height: 46,
    borderRadius: radius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityInfo: { flex: 1, flexShrink: 1, gap: 4 },
  priorityTitle: { ...typography.heading, fontSize: 16 },
  priorityText: { ...typography.small, flexShrink: 1 },
  crisisButtonWrap: { borderRadius: radius.round },
  crisisButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.s,
    borderRadius: radius.round,
    paddingVertical: spacing.m,
  },
  crisisButtonText: { color: colors.white, fontWeight: '800', fontSize: 16 },
  crisisPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    backgroundColor: colors.card,
    borderRadius: radius.m,
    paddingVertical: spacing.s,
    paddingHorizontal: spacing.m,
  },
  crisisText: { ...typography.body, flexShrink: 1 },
  secondaryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexGrow: 1,
    backgroundColor: colors.card,
    borderRadius: radius.round,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.goldSoft,
  },
  secondaryLabel: { fontSize: 12, fontWeight: '700', color: colors.goldDeep, flexShrink: 1 },
  progressTrack: {
    height: 8,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoftest,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: colors.gold, borderRadius: radius.round },
  quote: { ...typography.body, fontStyle: 'italic', textAlign: 'center', color: colors.primary },
  bulletinTeaser: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.goldSoft,
    borderRadius: radius.round,
    paddingVertical: spacing.s,
    paddingHorizontal: spacing.m,
  },
  bulletinTeaserText: {
    ...typography.small,
    fontWeight: '700',
    color: colors.brown,
    flex: 1,
    flexShrink: 1,
  },
  quoteSmall: { ...typography.small, fontStyle: 'italic', textAlign: 'center' },
});
