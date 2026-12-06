import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors } from './src/theme';
import type { RootStackParamList, TabsParamList } from './src/navigation';
import { TAB_ICONS } from './src/navigation';
import HomeScreen from './src/screens/HomeScreen';
import CrisisLogScreen from './src/screens/CrisisLogScreen';
import AlertScreen from './src/screens/AlertScreen';
import ResourcesScreen from './src/screens/ResourcesScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import HydrationScreen from './src/screens/HydrationScreen';
import HealthBookScreen from './src/screens/HealthBookScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import VaccinesScreen from './src/screens/VaccinesScreen';
import AppointmentsScreen from './src/screens/AppointmentsScreen';
import ConsultationsScreen from './src/screens/ConsultationsScreen';
import TreatmentsScreen from './src/screens/TreatmentsScreen';
import QuickActionsScreen from './src/screens/QuickActionsScreen';
import BrandLoader from './src/components/BrandLoader';
import LegalScreen from './src/screens/LegalScreen';
import EducationScreen from './src/screens/EducationScreen';
import BulletinScreen from './src/screens/BulletinScreen';
import { ReminderSync } from './src/reminders';
import { ChildProvider, useOnboarded } from './src/store';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from './src/components/Icon';
import { gradients } from './src/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<TabsParamList>();

const styles = StyleSheet.create({
  plusButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -18,
    shadowColor: colors.goldDeep,
    shadowOpacity: 0.35,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
});

function TabsNavigator() {
  /* Edge-to-edge : la barre d'onglets doit se relever au-dessus des
     boutons de navigation du téléphone. */
  const insets = useSafeAreaInsets();
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: route.name === 'Alerte' ? colors.danger : colors.primary,
        tabBarInactiveTintColor: colors.brownSoft,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.primarySoftest,
          height: 64 + insets.bottom,
          paddingBottom: 8 + insets.bottom,
          paddingTop: 6,
        },
        tabBarIcon: ({ focused, color, size }) => (
          <View style={{ alignItems: 'center' }}>
            <Ionicons
              name={TAB_ICONS[route.name as keyof typeof TAB_ICONS]}
              size={size - 2}
              color={color}
            />
          </View>
        ),
      })}
    >
      <Tabs.Screen name="Accueil" component={HomeScreen} />
      <Tabs.Screen name="Journal" component={CrisisLogScreen} />
      <Tabs.Screen
        name="Plus"
        component={QuickActionsScreen}
        options={{
          tabBarIcon: () => (
            <LinearGradient colors={[...gradients.goldButton]} style={styles.plusButton}>
              <Icon name="add" size={26} color={colors.white} />
            </LinearGradient>
          ),
          tabBarLabel: () => null,
        }}
      />
      <Tabs.Screen name="Alerte" component={AlertScreen} />
      <Tabs.Screen
        name="Ressources"
        component={ResourcesScreen}
        options={{ tabBarLabel: 'Famille' }}
      />
    </Tabs.Navigator>
  );
}

function RootNavigator() {
  const [onboarded, , ready] = useOnboarded();
  if (!ready) return <BrandLoader />;
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName={onboarded ? 'Tabs' : 'Welcome'}
    >
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Tabs" component={TabsNavigator} />
      <Stack.Screen name="Hydration" component={HydrationScreen} />
      <Stack.Screen name="HealthBook" component={HealthBookScreen} />
      <Stack.Screen name="Vaccines" component={VaccinesScreen} />
      <Stack.Screen name="Appointments" component={AppointmentsScreen} />
      <Stack.Screen name="Consultations" component={ConsultationsScreen} />
      <Stack.Screen name="Treatments" component={TreatmentsScreen} />
      <Stack.Screen name="Profil" component={ProfileScreen} />
      <Stack.Screen name="Legal" component={LegalScreen} />
      <Stack.Screen name="Education" component={EducationScreen} />
      <Stack.Screen name="Bulletin" component={BulletinScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <ChildProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <ReminderSync />
        <RootNavigator />
      </NavigationContainer>
    </ChildProvider>
  );
}
