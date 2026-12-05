import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import Icon from './Icon';
import { colors } from '../theme';
import { useProfile } from '../store';

/* Bouton de profil affiché en haut de toutes les pages : il ouvre la
   page Profil, que l'on soit dans un onglet ou dans la pile racine. */
export default function ProfileButton({ size = 40 }: { size?: number }) {
  const navigation = useNavigation<NavigationProp<Record<string, object | undefined>>>();
  const [profile] = useProfile();

  const open = () => {
    const parent = navigation.getParent();
    if (parent) {
      parent.navigate('Profil');
    } else {
      navigation.navigate('Profil');
    }
  };

  return (
    <TouchableOpacity
      accessibilityLabel="Ouvrir le profil"
      onPress={open}
      style={[styles.button, { width: size, height: size, borderRadius: size / 2 }]}
      activeOpacity={0.8}
    >
      {profile.photoUri ? (
        <Image source={{ uri: profile.photoUri }} style={styles.photo} />
      ) : profile.name ? (
        <View style={styles.placeholder}>
          <Text allowFontScaling={false} style={styles.initial}>
            {profile.name.charAt(0).toUpperCase()}
          </Text>
        </View>
      ) : (
        <View style={styles.placeholder}>
          <Icon name="person" size={size * 0.5} color={colors.gold} />
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderWidth: 2,
    borderColor: colors.gold,
    overflow: 'hidden',
    backgroundColor: colors.card,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoftest,
  },
  initial: {
    position: 'absolute',
    fontSize: 16,
    fontWeight: '700',
    color: colors.brown,
  },
});
