import React from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import Icon, { type IconName } from './Icon';
import { colors, radius, spacing, typography } from '../theme';

/* ---------- Card ---------- */

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/* ---------- Section title ---------- */

export function SectionTitle({
  icon,
  children,
}: {
  icon?: IconName;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.sectionTitleRow}>
      {icon ? <Icon name={icon} size={18} color={colors.primary} /> : null}
      <Text style={styles.sectionTitle} numberOfLines={1} ellipsizeMode="tail">
        {children}
      </Text>
    </View>
  );
}

/* ---------- Buttons ---------- */

export function PrimaryButton({
  label,
  onPress,
  icon,
  disabled,
  danger,
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        danger && styles.buttonDanger,
        disabled && styles.buttonDisabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
    >
      {icon ? <Icon name={icon} size={18} color={colors.white} /> : null}
      <Text style={styles.buttonText}>{label}</Text>
    </TouchableOpacity>
  );
}

export function GhostButton({
  label,
  onPress,
  icon,
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
}) {
  return (
    <TouchableOpacity style={styles.ghostButton} onPress={onPress} activeOpacity={0.8}>
      {icon ? <Icon name={icon} size={18} color={colors.primary} /> : null}
      <Text style={styles.ghostButtonText}>{label}</Text>
    </TouchableOpacity>
  );
}

/* ---------- Chip ---------- */

export function Chip({
  label,
  active,
  onPress,
  icon,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: IconName;
}) {
  const Comp = onPress ? TouchableOpacity : View;
  return (
    <Comp style={[styles.chip, active && styles.chipActive]}>
      {icon ? (
        <Icon name={icon} size={14} color={active ? colors.white : colors.primary} />
      ) : null}
      <Text style={[styles.chipText, active && styles.chipTextActive]} numberOfLines={1}>
        {label}
      </Text>
    </Comp>
  );
}

/* ---------- Labeled input ---------- */

export function Field({
  label,
  ...inputProps
}: { label: string } & TextInputProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[styles.fieldInput, inputProps.multiline && styles.fieldMultiline]}
        placeholderTextColor={colors.brownSoft}
        {...inputProps}
      />
    </View>
  );
}

/* ---------- Stat card ---------- */

export function StatCard({
  value,
  label,
  icon,
}: {
  value: string | number;
  label: string;
  icon?: IconName;
}) {
  return (
    <View style={styles.statCard}>
      {icon ? <Icon name={icon} size={20} color={colors.primary} /> : null}
      <Text style={styles.statValue} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.statLabel} numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
}

/* ---------- Empty state ---------- */

export function EmptyState({
  icon,
  title,
  text,
}: {
  icon: IconName;
  title: string;
  text?: string;
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Icon name={icon} size={30} color={colors.primarySoft} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {text ? (
        <Text style={styles.emptyText} numberOfLines={3}>
          {text}
        </Text>
      ) : null}
    </View>
  );
}

/* ---------- Screen header with back ---------- */

export function ScreenHeader({
  title,
  onBack,
  right,
}: {
  title: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.headerRow}>
      {onBack ? (
        <TouchableOpacity style={styles.backButton} onPress={onBack} hitSlop={8}>
          <Icon name="chevron-back" size={20} color={colors.primary} />
          <Text style={styles.backLabel}>Retour</Text>
        </TouchableOpacity>
      ) : null}
      <Text style={[styles.headerTitle, !onBack && styles.headerTitleNoBack]} numberOfLines={1}>
        {title}
      </Text>
      {right}
    </View>
  );
}

/* ---------- Info line (label : valeur) ---------- */

export function InfoLine({
  icon,
  label,
  value,
  valueColor,
}: {
  icon?: IconName;
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <View style={styles.infoLine}>
      {icon ? <Icon name={icon} size={16} color={colors.brownSoft} /> : null}
      <Text style={styles.infoLabel} numberOfLines={1}>
        {label}
      </Text>
      <Text style={[styles.infoValue, valueColor && { color: valueColor }]} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.s },
  sectionTitle: { ...typography.heading, flexShrink: 1 },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius.round,
    paddingVertical: spacing.m,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.s,
  },
  buttonDanger: { backgroundColor: colors.danger },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: colors.white, fontWeight: '800', fontSize: 16 },
  ghostButton: {
    borderRadius: radius.round,
    paddingVertical: spacing.m,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.s,
    borderWidth: 1.5,
    borderColor: colors.primarySoft,
  },
  ghostButtonText: { color: colors.primary, fontWeight: '800', fontSize: 15 },
  chip: {
    backgroundColor: colors.background,
    borderRadius: radius.round,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.primarySoftest,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    maxWidth: '100%',
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...typography.small, fontWeight: '700', flexShrink: 1 },
  chipTextActive: { color: colors.white },
  field: { gap: 4 },
  fieldLabel: { ...typography.small, fontWeight: '700' },
  fieldInput: {
    backgroundColor: colors.background,
    borderRadius: radius.m,
    paddingHorizontal: spacing.m,
    paddingVertical: 10,
    color: colors.brown,
    fontSize: 15,
  },
  fieldMultiline: { minHeight: 80, textAlignVertical: 'top', paddingTop: spacing.m },
  statCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    alignItems: 'center',
    gap: 2,
  },
  statValue: { fontSize: 24, fontWeight: '800', color: colors.primary },
  statLabel: { ...typography.small, textAlign: 'center' },
  empty: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.s,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoftest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { ...typography.heading, textAlign: 'center' },
  emptyText: { ...typography.small, textAlign: 'center' },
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
  },
  headerTitle: { ...typography.title, flexShrink: 1, fontSize: 22 },
  headerTitleNoBack: { flex: 1 },
  infoLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    paddingVertical: 2,
  },
  infoLabel: { ...typography.body, color: colors.brownSoft, flexShrink: 0 },
  infoValue: { ...typography.body, fontWeight: '700', flex: 1, textAlign: 'right' },
});
