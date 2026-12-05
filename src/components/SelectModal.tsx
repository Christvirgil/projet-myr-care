import React from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from './Icon';
import { colors, radius, spacing, typography } from '../theme';

export type SelectOption = { id: string; label: string };

type Props = {
  visible: boolean;
  title: string;
  options: SelectOption[];
  selected: string[];
  multi?: boolean;
  onClose: () => void;
  onToggle: (id: string) => void;
};

export default function SelectModal({
  visible,
  title,
  options,
  selected,
  multi = false,
  onClose,
  onToggle,
}: Props) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <FlatList
            data={options}
            keyExtractor={(item) => item.id}
            style={styles.list}
            renderItem={({ item }) => {
              const active = selected.includes(item.id);
              return (
                <TouchableOpacity
                  style={[styles.option, active && styles.optionActive]}
                  onPress={() => onToggle(item.id)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.optionText, active && styles.optionTextActive]}>
                    {item.label}
                  </Text>
                  {active ? (
                    <Icon
                      name={multi ? 'checkbox' : 'radio-button-on'}
                      size={20}
                      color={colors.primary}
                    />
                  ) : (
                    <Icon
                      name={multi ? 'square-outline' : 'radio-button-off'}
                      size={20}
                      color={colors.brownSoft}
                    />
                  )}
                </TouchableOpacity>
              );
            }}
          />
          <TouchableOpacity style={styles.doneButton} onPress={onClose} activeOpacity={0.8}>
            <Text style={styles.doneText}>Terminer</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(78,52,46,0.4)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.l,
    borderTopRightRadius: radius.l,
    paddingTop: spacing.s,
    paddingHorizontal: spacing.m,
    paddingBottom: spacing.l,
    maxHeight: '70%',
    gap: spacing.s,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoft,
    marginTop: spacing.xs,
  },
  title: { ...typography.heading, textAlign: 'center' },
  list: { flexGrow: 0 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s,
    paddingVertical: 12,
    paddingHorizontal: spacing.s,
    borderRadius: radius.m,
  },
  optionActive: { backgroundColor: colors.primarySoftest },
  optionText: { ...typography.body, flexShrink: 1 },
  optionTextActive: { color: colors.primary, fontWeight: '700' },
  doneButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.round,
    paddingVertical: 12,
    alignItems: 'center',
  },
  doneText: { color: colors.white, fontWeight: '800', fontSize: 15 },
});
