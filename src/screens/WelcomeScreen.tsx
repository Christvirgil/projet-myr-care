import React, { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '../components/Icon';
import { Field } from '../components/ui';
import { colors, gradients, radius, spacing, typography } from '../theme';
import { APP_NAME, BLOOD_GROUPS, SLOGAN } from '../data/content';
import { useChild, useOnboarded } from '../store';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

const HIGHLIGHTS = [
  {
    icon: 'book' as const,
    title: 'Carnet de santé vivant',
    text: 'Vaccins, consultations et traitements toujours à portée de main.',
  },
  {
    icon: 'pulse' as const,
    title: 'Journal de crise complet',
    text: 'Douleur, durée, symptômes : tout est noté pour mieux accompagner.',
  },
  {
    icon: 'calendar' as const,
    title: 'Rendez-vous suivis',
    text: 'Ne manquez plus aucune visite ni aucun contrôle médical.',
  },
];

export default function WelcomeScreen({ navigation }: Props) {
  const [, setOnboarded] = useOnboarded();
  const { addChild } = useChild();
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [bloodGroup, setBloodGroup] = useState('SS');
  const [doctorPhone, setDoctorPhone] = useState('');

  const start = () => {
    addChild({
      name: name.trim() || 'Mon enfant',
      age: age.trim(),
      bloodGroup,
      doctorPhone: doctorPhone.trim(),
    });
    setOnboarded(true);
    navigation.replace('Tabs');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} bounces={false}>
          <View style={styles.hero}>
            <Image
              source={require('../../assets/logo-myr-care.jpg')}
              style={styles.logo}
              resizeMode="cover"
            />
            <Text style={styles.appName}>{APP_NAME}</Text>
            <Text style={styles.slogan}>{SLOGAN}</Text>
          </View>

          <View style={styles.highlights}>
            {HIGHLIGHTS.map((item) => (
              <View key={item.title} style={styles.highlightRow}>
                <View style={styles.highlightIcon}>
                  <Icon name={item.icon} size={20} color={colors.primary} />
                </View>
                <View style={styles.highlightText}>
                  <Text style={styles.highlightTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.highlightBody} numberOfLines={2}>
                    {item.text}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Créer le profil de votre enfant</Text>
            <Text style={styles.formSub}>
              Vous pourrez modifier ces informations à tout moment dans le profil.
            </Text>

            <Field
              label="Prénom de l'enfant"
              value={name}
              onChangeText={setName}
              placeholder="Ex : Lina"
            />
            <Field
              label="Âge"
              value={age}
              onChangeText={setAge}
              placeholder="Ex : 5 ans"
            />
            <Field
              label="Téléphone du médecin (facultatif)"
              value={doctorPhone}
              onChangeText={setDoctorPhone}
              placeholder="Ex : 01 23 45 67 89"
              keyboardType="phone-pad"
            />

            <Text style={styles.groupLabel}>Électrophorèse de l’hémoglobine</Text>
            <View style={styles.groupRow}>
              {BLOOD_GROUPS.map((group) => (
                <Pressable
                  key={group}
                  onPress={() => setBloodGroup(group)}
                  style={[styles.groupChip, bloodGroup === group && styles.groupChipActive]}
                >
                  <Text
                    style={[styles.groupChipText, bloodGroup === group && styles.groupChipTextActive]}
                  >
                    {group}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <TouchableOpacity style={styles.ctaWrap} onPress={start} activeOpacity={0.85}>
            <LinearGradient colors={[...gradients.goldButton]} style={styles.cta}>
              <Icon name="heart" size={18} color={colors.white} />
              <Text style={styles.ctaText}>Commencer</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Legal')} activeOpacity={0.7}>
            <Text style={styles.legalLink}>
              Politique de confidentialité et conditions d’utilisation
            </Text>
          </TouchableOpacity>

          <View style={styles.partnerBlock}>
            <Image
              source={require('../../assets/association-ev.jpg')}
              style={styles.partnerLogo}
              resizeMode="contain"
            />
            <Text style={styles.partnerText}>
              En partenariat avec l’association Espoir de Vivre
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: spacing.l, paddingBottom: spacing.xl, gap: spacing.l },
  hero: { alignItems: 'center', gap: 4, marginTop: spacing.s },
  logo: {
    width: 150,
    height: 150,
    borderRadius: radius.l,
    marginBottom: spacing.s,
    borderWidth: 3,
    borderColor: colors.goldSoft,
  },
  appName: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 2,
  },
  slogan: { ...typography.body, fontStyle: 'italic', textAlign: 'center' },
  highlights: { gap: spacing.s },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
  },
  highlightIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoftest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightText: { flex: 1, flexShrink: 1, gap: 2 },
  highlightTitle: { ...typography.heading, fontSize: 15 },
  highlightBody: { ...typography.small },
  formCard: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  formTitle: { ...typography.heading, fontSize: 18 },
  formSub: { ...typography.small },
  groupLabel: { ...typography.small, fontWeight: '700', marginTop: spacing.xs },
  groupRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s },
  groupChip: {
    backgroundColor: colors.background,
    borderRadius: radius.round,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.primarySoftest,
  },
  groupChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  groupChipText: { ...typography.small, fontWeight: '700', color: colors.brown },
  groupChipTextActive: { color: colors.white },
  ctaWrap: { borderRadius: radius.round },
  cta: {
    borderRadius: radius.round,
    paddingVertical: spacing.m,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.s,
  },
  ctaText: { color: colors.white, fontWeight: '800', fontSize: 16 },
  legalLink: { ...typography.small, textAlign: 'center', textDecorationLine: 'underline' },
  partnerBlock: { alignItems: 'center', gap: spacing.s },
  partnerLogo: { height: 60, borderRadius: radius.m },
  partnerText: { ...typography.small, fontStyle: 'italic', textAlign: 'center' },
});
