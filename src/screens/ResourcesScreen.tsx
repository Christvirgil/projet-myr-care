import React, { useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import ProfileButton from '../components/ProfileButton';
import { colors, radius, spacing, typography } from '../theme';
import {
  COMMANDMENTS,
  VACCINATION_SCHEDULE,
  VACCINATION_TIPS,
} from '../data/content';
import { useVaccines, VACCINE_SEEDS } from '../store';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { TabsParamList } from '../navigation';

type Props = BottomTabScreenProps<TabsParamList, 'Ressources'>;
type Section = 'conseils' | 'vaccins';

const DAILY_ALERTS = [
  {
    id: 'chaleur',
    icon: 'thermometer',
    color: colors.danger,
    title: 'Alerte chaleur',
    text:
      'Grand chaleur = risque de déshydratation et de crise. Donnez à boire très souvent, évitez le soleil de midi, jamais d’effort intense quand il fait chaud.',
  },
  {
    id: 'froid',
    icon: 'snow',
    color: colors.primary,
    title: 'Alerte froid',
    text:
      'Le froid déclenche des crises. Couvrez bien l’enfant (mains, pieds, tête), évitez les bains froids et la climatisation directe.',
  },
  {
    id: 'hydratation',
    icon: 'water',
    color: colors.goldDeep,
    title: 'Alerte hydratation',
    text:
      'L’eau est le meilleur remède : visez 8 verres par jour, plus s’il fait chaud ou après le sport.',
  },
] as const;

export default function ResourcesScreen({ navigation }: Props) {
  const [section, setSection] = useState<Section>('conseils');
  const [openCommandment, setOpenCommandment] = useState<number | null>(0);
  const { map } = useVaccines();
  const doneCount = VACCINE_SEEDS.filter((v) => map[v.id]?.done).length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <View style={styles.topRow}>
          <Text style={styles.title}>Ressources</Text>
          <ProfileButton size={36} />
        </View>

        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, section === 'conseils' && styles.tabActive]}
            onPress={() => setSection('conseils')}
          >
            <Text
              style={[styles.tabText, section === 'conseils' && styles.tabTextActive]}
              numberOfLines={1}
            >
              Commandements
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, section === 'vaccins' && styles.tabActive]}
            onPress={() => setSection('vaccins')}
          >
            <Text
              style={[styles.tabText, section === 'vaccins' && styles.tabTextActive]}
              numberOfLines={1}
            >
              Vaccination
            </Text>
          </TouchableOpacity>
        </View>

        {section === 'conseils' ? (
          <>
            <View style={styles.introCard}>
              <Text style={styles.introTitle}>
                Les 10 commandements de l’enfant drépanocytaire
              </Text>
              <Text style={styles.introText}>
                Touchez un commandement pour lire le conseil.
              </Text>
            </View>
            {COMMANDMENTS.map((item, index) => {
              const open = openCommandment === index;
              return (
                <TouchableOpacity
                  key={item.title}
                  style={styles.card}
                  activeOpacity={0.85}
                  onPress={() => setOpenCommandment(open ? null : index)}
                >
                  <View style={styles.row}>
                    <View style={styles.numberBadge}>
                      <Text style={styles.numberText} numberOfLines={1}>
                        {index + 1}
                      </Text>
                    </View>
                    <Text style={styles.accordionTitle} numberOfLines={2}>
                      {item.title}
                    </Text>
                    <Icon
                      name={open ? 'chevron-up' : 'chevron-down'}
                      size={18}
                      color={colors.brownSoft}
                    />
                  </View>
                  {open && <Text style={styles.accordionText}>{item.text}</Text>}
                </TouchableOpacity>
              );
            })}
            <View style={styles.tipCard}>
              <View style={styles.tipHeader}>
                <Icon name="water" size={18} color={colors.gold} />
                <Text style={styles.tipTitle} numberOfLines={1}>
                  Le réflexe hydratation
                </Text>
              </View>
              <Text style={styles.tipText}>
                Boire de l’eau régulièrement tout au long de la journée, sans attendre d’avoir soif.
              </Text>
            </View>

            <Text style={styles.sectionTitle}>Comprendre la maladie</Text>
            <TouchableOpacity
              style={styles.eduCard}
              activeOpacity={0.85}
              onPress={() => navigation.getParent()?.navigate('Education')}
            >
              <View style={styles.eduImageWrapper}>
                <Image
                  source={require('../../assets/edu-comprendre-1min.jpg')}
                  style={styles.eduImage}
                  resizeMode="cover"
                />
              </View>
              <View style={styles.eduLinkRow}>
                <View style={styles.textBlock}>
                  <Text style={styles.eduTitle}>10 articles pour tout comprendre</Text>
                  <Text style={styles.eduText}>
                    La maladie, la transmission, les crises, l’école, les idées fausses.
                  </Text>
                </View>
                <Icon name="chevron-forward" size={18} color={colors.brownSoft} />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.bulletinCard}
              activeOpacity={0.85}
              onPress={() => navigation.getParent()?.navigate('Bulletin')}
            >
              <View style={styles.alertRow}>
                <View style={[styles.alertIconBadge, { backgroundColor: `${colors.gold}26` }]}>
                  <Icon name="newspaper" size={20} color={colors.goldDeep} />
                </View>
                <View style={styles.alertTextBlock}>
                  <Text style={[styles.alertTitle, { color: colors.goldDeep }]}>
                    Bulletin d’info des Mamans Guerrières
                  </Text>
                  <Text style={styles.alertText}>
                    Numéro 1 : l’édito, les témoignages, l’astuce du mois et l’agenda.
                  </Text>
                </View>
                <Icon name="chevron-forward" size={18} color={colors.brownSoft} />
              </View>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>Alertes du quotidien</Text>
            {DAILY_ALERTS.map((alert) => (
              <View key={alert.id} style={styles.alertCard}>
                <View style={styles.alertRow}>
                  <View style={[styles.alertIconBadge, { backgroundColor: `${alert.color}1A` }]}>
                    <Icon name={alert.icon} size={20} color={alert.color} />
                  </View>
                  <View style={styles.alertTextBlock}>
                    <Text style={[styles.alertTitle, { color: alert.color }]}>{alert.title}</Text>
                    <Text style={styles.alertText}>{alert.text}</Text>
                  </View>
                </View>
              </View>
            ))}
          </>
        ) : (
          <>
            <View style={styles.introCard}>
              <Text style={styles.introTitle}>Calendrier de vaccination</Text>
              <Text style={styles.introText}>Protéger votre enfant, c’est le vacciner.</Text>
            </View>

            <View style={styles.progressCard}>
              <Text style={styles.progressText} numberOfLines={1}>
                {doneCount} vaccin{doneCount > 1 ? 's' : ''} sur {VACCINE_SEEDS.length} marqué
                {doneCount > 1 ? 's' : ''} comme fait dans le carnet
              </Text>
              <TouchableOpacity
                style={styles.linkButton}
                onPress={() => navigation.getParent()?.navigate('Vaccines')}
                activeOpacity={0.8}
              >
                <Text style={styles.linkText} numberOfLines={1}>
                  Gérer le calendrier vaccinal
                </Text>
                <Icon name="chevron-forward" size={16} color={colors.primary} />
              </TouchableOpacity>
            </View>

            <View style={styles.card}>
              {VACCINATION_SCHEDULE.map((item, index) => (
                <View
                  key={item.age}
                  style={[styles.vaccineRow, index > 0 && styles.vaccineDivider]}
                >
                  <Text style={styles.vaccineAge} numberOfLines={1}>
                    {item.age}
                  </Text>
                  <Text style={styles.vaccineName}>{item.vaccines}</Text>
                </View>
              ))}
            </View>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Pourquoi vacciner ?</Text>
              <Text style={styles.cardText}>
                • Protège contre les maladies graves{'\n'}• Renforce le système immunitaire{'\n'}•
                Protège aussi les camarades et la communauté
              </Text>
            </View>
            <View style={styles.tipCard}>
              {VACCINATION_TIPS.map((tip) => (
                <View key={tip} style={styles.tipRow}>
                  <Icon name="checkmark-circle" size={16} color={colors.success} />
                  <Text style={styles.tipText}>{tip}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        <View style={styles.partnerCard}>
          <Text style={styles.partnerTitle}>Avec l’association Espoir de Vivre</Text>
          <View style={styles.partnerLogoWrapper}>
            <Image
              source={require('../../assets/association-ev.jpg')}
              style={styles.partnerLogo}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.partnerText}>
            Lutte pour les enfants drépanocytaires, orphelins et handicapés.
          </Text>
        </View>

        <Text style={styles.footer}>
          Toujours suivre l’avis de votre pédiatre ou professionnel de santé.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.m },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 24, fontWeight: '800', color: colors.brown, flex: 1 },
  tabs: { flexDirection: 'row', gap: spacing.s },
  tab: {
    flex: 1,
    flexShrink: 1,
    backgroundColor: colors.card,
    borderRadius: radius.round,
    paddingVertical: spacing.s,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.primarySoftest,
  },
  tabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { ...typography.small, fontWeight: '700', color: colors.brown },
  tabTextActive: { color: colors.white },
  introCard: {
    backgroundColor: colors.primarySoftest,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: 4,
  },
  introTitle: { ...typography.heading, fontSize: 19 },
  introText: { ...typography.body, fontStyle: 'italic' },
  progressCard: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  progressText: { ...typography.small },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primarySoftest,
    borderRadius: radius.m,
    paddingVertical: spacing.s,
    paddingHorizontal: spacing.m,
  },
  linkText: { ...typography.body, color: colors.primary, fontWeight: '700', flexShrink: 1 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.m },
  numberBadge: {
    width: 32,
    height: 32,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoftest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: { fontSize: 15, fontWeight: '800', color: colors.primary },
  textBlock: { flex: 1, flexShrink: 1, gap: 2 },
  cardTitle: { ...typography.heading, fontSize: 16 },
  cardText: { ...typography.body, lineHeight: 22 },
  accordionTitle: { ...typography.heading, fontSize: 16, flex: 1, flexShrink: 1 },
  accordionText: { ...typography.body, lineHeight: 22, marginTop: spacing.s },
  tipCard: {
    backgroundColor: colors.goldSoft,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  tipHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.s },
  tipTitle: { ...typography.heading, fontSize: 16, flexShrink: 1 },
  tipRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.s },
  tipText: { ...typography.body, lineHeight: 22, flex: 1, flexShrink: 1 },
  vaccineRow: { gap: 2, paddingVertical: spacing.s },
  vaccineDivider: { borderTopWidth: 1, borderTopColor: colors.primarySoftest },
  vaccineAge: { ...typography.heading, fontSize: 15, color: colors.primary },
  vaccineName: { ...typography.body },
  footer: { ...typography.small, textAlign: 'center', marginTop: spacing.s },
  sectionTitle: { ...typography.heading, fontSize: 18 },
  eduCard: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  eduLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
  },
  bulletinCard: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    borderWidth: 1,
    borderColor: colors.goldSoft,
  },
  eduImageWrapper: {
    borderRadius: radius.m,
    overflow: 'hidden',
    height: 200,
    backgroundColor: colors.primarySoftest,
  },
  eduImage: { width: '100%', height: '100%' },
  eduTitle: { ...typography.heading, fontSize: 16 },
  eduText: { ...typography.small, lineHeight: 19 },
  alertCard: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
  },
  alertRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.m },
  alertIconBadge: {
    width: 40,
    height: 40,
    borderRadius: radius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertTextBlock: { flex: 1, flexShrink: 1, gap: 2 },
  alertTitle: { ...typography.heading, fontSize: 16 },
  alertText: { ...typography.body, lineHeight: 22 },
  partnerCard: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    alignItems: 'center',
    gap: spacing.s,
  },
  partnerTitle: { ...typography.heading, fontSize: 16, textAlign: 'center' },
  partnerLogoWrapper: {
    width: '100%',
    backgroundColor: colors.white,
    borderRadius: radius.m,
    padding: spacing.s,
  },
  partnerLogo: { width: '100%', height: 90 },
  partnerText: { ...typography.small, textAlign: 'center' },
});
