import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Icon from '../components/Icon';
import ProfileButton from '../components/ProfileButton';
import { Card, ScreenHeader, SectionTitle } from '../components/ui';
import { colors, gradients, radius, spacing, typography } from '../theme';
import { APP_NAME, SLOGAN } from '../data/content';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Legal'>;

const PRIVACY: string[] = [
  'Toutes les informations que vous notez (journal de crise, hydratation, vaccins, rendez-vous, consultations, traitements, photos) sont enregistrées uniquement sur votre téléphone.',
  'Aucune donnée n’est envoyée sur Internet, ni vendue, ni partagée. L’application fonctionne sans compte et sans connexion.',
  'Si vous supprimez l’application, les données enregistrées sur le téléphone sont supprimées avec elle.',
  'Les rappels (eau, médicaments, rendez-vous) sont des notifications locales : elles restent activées seulement si vous les choisissez, et se désactivent à tout moment.',
];

const TERMS: string[] = [
  `${APP_NAME} est un carnet d’accompagnement pour les familles dont un enfant vit avec la drépanocytose. Elle aide à noter, suivre et se souvenir.`,
  'Elle ne remplace en aucun cas l’avis, le diagnostic ou la prescription d’un médecin. Suivez toujours les consignes de l’équipe médicale qui suit votre enfant.',
  'Les dates de vaccins et de rendez-vous sont saisies par vous. Vérifiez toujours le carnet de santé papier avant de valider une information.',
];

const EMERGENCIES = [
  { icon: 'medical' as const, label: 'SAMU', number: '15' },
  { icon: 'call' as const, label: 'Urgences européennes', number: '112' },
];

export default function LegalScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <ScreenHeader
          title="Politique & conditions"
          onBack={() => navigation.goBack()}
          right={<ProfileButton size={34} />}
        />

        <LinearGradient colors={[...gradients.hero]} style={styles.hero}>
          <Text style={styles.heroName}>{APP_NAME}</Text>
          <Text style={styles.heroSlogan} numberOfLines={1}>
            {SLOGAN}
          </Text>
          <View style={styles.heroPill}>
            <Icon name="lock-closed" size={12} color={colors.white} />
            <Text style={styles.heroPillText}>Vos données restent sur votre téléphone</Text>
          </View>
        </LinearGradient>

        <Card>
          <SectionTitle icon="lock-closed">Politique de confidentialité</SectionTitle>
          {PRIVACY.map((paragraph) => (
            <View key={paragraph} style={styles.itemRow}>
              <Icon name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.itemText}>{paragraph}</Text>
            </View>
          ))}
        </Card>

        <Card>
          <SectionTitle icon="document-text">Conditions d’utilisation</SectionTitle>
          {TERMS.map((paragraph) => (
            <View key={paragraph} style={styles.itemRow}>
              <Icon name="checkmark-circle" size={16} color={colors.primary} />
              <Text style={styles.itemText}>{paragraph}</Text>
            </View>
          ))}
        </Card>

        <View style={styles.emergencyCard}>
          <View style={styles.emergencyHeader}>
            <Icon name="warning" size={18} color={colors.danger} />
            <Text style={styles.emergencyTitle}>En cas d’urgence, n’attendez pas</Text>
          </View>
          {EMERGENCIES.map((entry) => (
            <View key={entry.number} style={styles.emergencyRow}>
              <View style={styles.emergencyIcon}>
                <Icon name={entry.icon} size={16} color={colors.danger} />
              </View>
              <Text style={styles.emergencyLabel}>{entry.label}</Text>
              <Text style={styles.emergencyNumber}>{entry.number}</Text>
            </View>
          ))}
        </View>

        <View style={styles.partnerCard}>
          <Image
            source={require('../../assets/association-ev.jpg')}
            style={styles.partnerLogo}
            resizeMode="contain"
          />
          <Text style={styles.partnerTitle}>Avec l’association Espoir de Vivre</Text>
          <Text style={styles.partnerText}>
            MYR CARE est réalisée avec l’association Espoir de Vivre, qui lutte pour les
            enfants drépanocytaires, orphelins et handicapés.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerName}>{APP_NAME}</Text>
          <Text style={styles.footerTagline}>Prendre soin de soi, chaque jour</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.m },
  hero: {
    borderRadius: radius.l,
    padding: spacing.l,
    alignItems: 'center',
    gap: 4,
  },
  heroName: { fontSize: 24, fontWeight: '800', color: colors.white, letterSpacing: 3 },
  heroSlogan: { fontSize: 13, color: colors.white, opacity: 0.95, fontStyle: 'italic' },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.s,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: radius.round,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  heroPillText: { color: colors.white, fontSize: 12, fontWeight: '700' },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.s,
    marginBottom: spacing.s,
  },
  itemText: { ...typography.body, flex: 1, flexShrink: 1, lineHeight: 22 },
  emergencyCard: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
    borderWidth: 1.5,
    borderColor: colors.danger,
  },
  emergencyHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.s },
  emergencyTitle: { ...typography.heading, color: colors.danger, flexShrink: 1 },
  emergencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    backgroundColor: colors.background,
    borderRadius: radius.m,
    paddingVertical: 10,
    paddingHorizontal: spacing.s,
  },
  emergencyIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoftest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emergencyLabel: { ...typography.body, fontWeight: '600', flex: 1, flexShrink: 1 },
  emergencyNumber: { fontSize: 20, fontWeight: '800', color: colors.danger },
  partnerCard: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  partnerLogo: { height: 90, alignSelf: 'center' },
  partnerTitle: { ...typography.heading, textAlign: 'center' },
  partnerText: { ...typography.body },
  footer: { alignItems: 'center', gap: 2, marginTop: spacing.s },
  footerName: { fontSize: 16, fontWeight: '800', color: colors.gold, letterSpacing: 3 },
  footerTagline: { ...typography.small, fontStyle: 'italic' },
});
