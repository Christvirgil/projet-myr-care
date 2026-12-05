import React, { useEffect, useMemo } from 'react';
import { ActivityIndicator, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients, radius } from '../theme';
import { APP_NAME, SLOGAN } from '../data/content';

export default function BrandLoader() {
  const pulse = useMemo(() => new Animated.Value(1), []);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.08,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <LinearGradient colors={[...gradients.hero]} style={styles.safe}>
      <View style={styles.center}>
        <Animated.Image
          source={require('../../assets/logo-myr-care.jpg')}
          style={[styles.logo, { transform: [{ scale: pulse }] }]}
          resizeMode="cover"
        />
        <Text style={styles.appName}>{APP_NAME}</Text>
        <Text style={styles.slogan} numberOfLines={2}>
          {SLOGAN}
        </Text>
        <View style={styles.spinnerBox}>
          <ActivityIndicator color={colors.white} size="large" />
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 32 },
  logo: {
    width: 140,
    height: 140,
    borderRadius: radius.l,
    borderWidth: 3,
    borderColor: colors.white,
    marginBottom: 16,
  },
  appName: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: 3,
  },
  slogan: { fontSize: 14, color: colors.white, opacity: 0.95, fontStyle: 'italic', textAlign: 'center' },
  spinnerBox: { marginTop: 24 },
});
