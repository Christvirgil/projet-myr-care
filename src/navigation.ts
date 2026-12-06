import type { IconName } from './components/Icon';

export type RootStackParamList = {
  Welcome: undefined;
  Tabs: undefined;
  Hydration: undefined;
  HealthBook: undefined;
  Vaccines: undefined;
  Appointments: undefined;
  Consultations: undefined;
  Treatments: undefined;
  Profil: undefined;
  Legal: undefined;
  Education: undefined;
  Bulletin: undefined;
};

export type TabsParamList = {
  Accueil: undefined;
  Journal: undefined;
  Plus: undefined;
  Alerte: undefined;
  Ressources: undefined;
};

export const TAB_ICONS: Record<Exclude<keyof TabsParamList, 'Plus'>, IconName> = {
  Accueil: 'home',
  Journal: 'reader',
  Alerte: 'notifications',
  Ressources: 'medkit',
};
