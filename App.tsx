import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { colors } from './src/theme';
import type { RootStackParamList, TabsParamList } from './src/navigation';
import HomeScreen from './src/screens/HomeScreen';
import CrisisLogScreen from './src/screens/CrisisLogScreen';
import AlertScreen from './src/screens/AlertScreen';
import ResourcesScreen from './src/screens/ResourcesScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import HydrationScreen from './src/screens/HydrationScreen';
import HealthBookScreen from './src/screens/HealthBookScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<TabsParamList>();

const TAB_ICONS: Record<keyof TabsParamList, string> = {
  Accueil: '🏠',
  Journal: '📔',
  Alerte: '🚨',
  Ressources: '📚',
  Profil: '👧',
};

function TabIcon({ route, focused }: { route: keyof TabsParamList; focused: boolean }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.55 }}>{TAB_ICONS[route]}</Text>
    </View>
  );
}

function TabsNavigator() {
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
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarIcon: ({ focused }) => (
          <TabIcon route={route.name as keyof TabsParamList} focused={focused} />
        ),
      })}
    >
      <Tabs.Screen name="Accueil" component={HomeScreen} />
      <Tabs.Screen name="Journal" component={CrisisLogScreen} />
      <Tabs.Screen name="Alerte" component={AlertScreen} />
      <Tabs.Screen name="Ressources" component={ResourcesScreen} />
      <Tabs.Screen name="Profil" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Tabs" component={TabsNavigator} />
        <Stack.Screen name="Hydration" component={HydrationScreen} />
        <Stack.Screen name="HealthBook" component={HealthBookScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
