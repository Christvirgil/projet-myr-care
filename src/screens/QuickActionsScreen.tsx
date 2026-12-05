import React from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';import { SafeAreaView } from 'react-native-safe-area-context';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import Icon from '../components/Icon';
import ProfileButton from '../components/ProfileButton';
import { colors, radius, spacing, typography } from '../theme';
import type { IconName } from '../components/Icon';
import type { RootStackParamList, TabsParamList } from '../navigation';
import { useRemindersSettings, type RemindersSettings } from '../store';

type Props = BottomTabScreenProps<TabsParamList, 'Plus'>;

type QuickAction = {
  id: string;
  icon: IconName;
  label: string;
  tab?: keyof TabsParamList;
  route?: keyof RootStackParamList;
};

const ACTIONS: QuickAction[] = [
  { id: 'crise', icon: 'pulse', label: 'Noter une crise', tab: 'Journal' },
  { id: 'rdv', icon: 'calendar', label: 'Nouveau rendez-vous', route: 'Appointments' },
  {
    id: 'consultation',
    icon: 'clipboard-outline',
    label: 'Nouvelle consultation',
    route: 'Consultations',
  },
  { id: 'traitement', icon: 'medical', label: 'Ajouter un traitement', route: 'Treatments' },
  { id: 'eau', icon: 'water', label: 'Hydratation du jour', route: 'Hydration' },
];

const REMINDER_OPTIONS: {
  key: keyof RemindersSettings;
  icon: IconName;
  label: string;
  detail: string;
}[] = [
  {
    key: 'hydration',
    icon: 'water',
    label: 'Rappel eau',
    detail: 'Deux rappels discrets par jour, à 10h et 16h.',
  },
  {
    key: 'meds',
    icon: 'medical',
    label: 'Rappel médicaments',
    detail: 'Aux heures exactes des traitements actifs.',
  },
  {
    key: 'appointments',
    icon: 'calendar',
    label: 'Rappel rendez-vous',
    detail: 'La veille de chaque rendez-vous, à 18h.',
  },
];

export default function QuickActionsScreen({ navigation }: Props) {
  const [settings, setSettings] = useRemindersSettings();

  const enableReminder = (key: keyof RemindersSettings, value: boolean) => {
    setSettings({ ...settings, [key]: value });
    if (value) {
      Alert.alert(
        'Rappel activé',
        'Vous recevrez une notification discrète, sans son. Vous pouvez la désactiver ici à tout moment.'
      );
    }
  };

  const go = (action: QuickAction) => {
    if (action.tab) {
      navigation.navigate(action.tab);
    } else if (action.route) {
      navigation.getParent()?.navigate(action.route);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('Accueil')}>
          <Icon name="chevron-back" size={20} color={colors.primary} />
          <Text style={styles.backLabel}>Retour</Text>
        </TouchableOpacity>
        <ProfileButton size={36} />
      </View>

      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <Text style={styles.title}>Aller à l’essentiel</Text>
        <Text style={styles.subtitle}>Que voulez-vous faire maintenant ?</Text>

        {ACTIONS.map((action) => (
          <TouchableOpacity
            key={action.id}
            style={styles.action}
            onPress={() => go(action)}
            activeOpacity={0.75}
          >
            <View style={styles.actionIcon}>
              <Icon name={action.icon} size={22} color={colors.primary} />
            </View>
            <Text style={styles.actionLabel} numberOfLines={1}>
              {action.label}
            </Text>
            <Icon name="chevron-forward" size={18} color={colors.brownSoft} />
          </TouchableOpacity>
        ))}

        <Text style={styles.sectionTitle}>Rappels (au choix)</Text>
        <View style={styles.remindersCard}>
          {REMINDER_OPTIONS.map((option, index) => (
            <View
              key={option.key}
              style={[styles.reminderRow, index > 0 && styles.reminderDivider]}
            >
              <View style={styles.reminderIcon}>
                <Icon name={option.icon} size={20} color={colors.goldDeep} />
              </View>
              <View style={styles.reminderInfo}>
                <Text style={styles.reminderLabel} numberOfLines={1}>
                  {option.label}
                </Text>
                <Text style={styles.reminderDetail}>{option.detail}</Text>
              </View>
              <Switch
                value={settings[option.key]}
                onValueChange={(value) => enableReminder(option.key, value)}
                trackColor={{ false: colors.primarySoftest, true: colors.primary }}
                thumbColor={colors.white}
              />
            </View>
          ))}
          <Text style={styles.remindersNote}>
            Notifications silencieuses et discrètes. Activez seulement ce qui vous aide.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', padding: spacing.m, paddingBottom: 0 },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: colors.card,
    borderRadius: radius.round,
    paddingVertical: 8,
    paddingRight: 14,
    paddingLeft: 10,
  },
  backLabel: { ...typography.small, color: colors.primary, fontWeight: '700' },
  content: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.m },
  title: { fontSize: 24, fontWeight: '800', color: colors.brown },
  subtitle: { ...typography.body, marginTop: -spacing.s },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    borderWidth: 1,
    borderColor: colors.primarySoftest,
  },
  actionIcon: {
    width: 46,
    height: 46,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoftest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: { ...typography.body, fontWeight: '700', flex: 1, flexShrink: 1 },
  sectionTitle: { ...typography.heading, fontSize: 18, marginTop: spacing.s },
  remindersCard: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
    borderWidth: 1,
    borderColor: colors.goldSoft,
  },
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    paddingVertical: spacing.xs,
  },
  reminderDivider: { borderTopWidth: 1, borderTopColor: colors.primarySoftest },
  reminderIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.round,
    backgroundColor: colors.goldLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderInfo: { flex: 1, flexShrink: 1, gap: 2 },
  reminderLabel: { ...typography.body, fontWeight: '700' },
  reminderDetail: { ...typography.small, flexShrink: 1 },
  remindersNote: { ...typography.small, fontStyle: 'italic', marginTop: spacing.xs },
});
