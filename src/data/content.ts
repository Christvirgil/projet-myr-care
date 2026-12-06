export const APP_NAME = 'MYR CARE';
export const SLOGAN = 'Une maladie, tous les continents, une seule famille';

export const HYDRATION_GLASS_ML = 150;
export const HYDRATION_GOAL_ML = 1200;

export const MOODS = [
  { id: 'heureuse', label: 'Heureuse' },
  { id: 'calme', label: 'Calme' },
  { id: 'fatiguee', label: 'Fatiguée' },
  { id: 'triste', label: 'Triste' },
] as const;

export const PAIN_LABELS: Record<number, string> = {
  0: 'Aucune douleur',
  1: 'Très légère',
  2: 'Légère',
  3: 'Sensible',
  4: 'Modérée',
  5: 'Modérée',
  6: 'Forte',
  7: 'Forte',
  8: 'Très forte',
  9: 'Insupportable',
  10: 'Urgence',
};

export const CRISIS_TAGS = [
  { id: 'repos', label: 'Repos' },
  { id: 'hydratation', label: 'Hydratation' },
  { id: 'sommeil', label: 'Sommeil OK' },
  { id: 'medicament', label: 'Médicament pris' },
  { id: 'chaleur', label: 'Tenue au chaud' },
] as const;

export const CRISIS_SYMPTOMS = [
  'Fièvre',
  'Douleurs osseuses',
  'Gonflement mains / pieds',
  'Fatigue intense',
  'Jaunisse',
  'Essoufflement',
  'Pâleur',
  'Maux de ventre',
] as const;

export const CRISIS_LOCATIONS = [
  'Bras',
  'Jambes',
  'Dos',
  'Ventre',
  'Poitrine',
  'Tête',
  'Plusieurs zones',
] as const;

export const CRISIS_STEPS = [
  {
    title: "Donne de l'eau",
    text: 'Proposer quelques gorgées d’eau fraîche, doucement.',
  },
  {
    title: 'Mets au chaud',
    text: 'Couvrir avec une couverture douce, garder au chaud.',
  },
  {
    title: 'Appelle le médecin',
    text: 'Contacter votre professionnel de santé sans attendre.',
  },
];

export const EMERGENCY_NUMBERS = [
  { label: 'Urgence médicale (SAMU)', number: '15' },
  { label: 'Urgence européenne', number: '112' },
  { label: 'Ligne MYR CARE 24/7', number: '01 23 45 67 89' },
];

export const COMMANDMENTS = [
  { title: 'Bois beaucoup d’eau', text: 'Reste bien hydraté(e) toute la journée.' },
  { title: 'Ne prends pas froid', text: 'Habille-toi chaudement, surtout l’hiver.' },
  { title: 'Repose-toi', text: 'Dors suffisamment et fais des pauses quand tu es fatigué(e).' },
  { title: 'Prends ton acide folique', text: 'Suis toujours ton traitement comme prescrit.' },
  { title: 'Va à tes rendez-vous', text: 'Rends visite à ton médecin régulièrement.' },
  { title: 'Mange équilibré', text: 'Fruits, légumes et repas variés pour être fort·e.' },
  { title: 'Protège-toi du froid et du vent', text: 'Couvre-toi bien dehors.' },
  { title: 'Évite les efforts trop intenses', text: 'Joue calmement et écoute ton corps.' },
  { title: 'Parle à un adulte si tu as mal', text: 'Dis-le à tes parents ou à ton soignant.' },
  { title: 'Garde le sourire', text: 'Tu es courageux(se) et aimé(e) !' },
];

export const VACCINATION_SCHEDULE = [
  { age: 'À la naissance', vaccines: 'BCG + Hépatite B' },
  { age: '2 mois', vaccines: 'DTCa + Polio + Pneumocoque + Rotavirus' },
  { age: '4 mois', vaccines: 'DTCa + Polio + Pneumocoque + Rotavirus' },
  { age: '6 mois', vaccines: 'DTCa + Polio + Hépatite B' },
  { age: '12 mois', vaccines: 'ROR (Rougeole-Oreillons-Rubéole)' },
];

export const VACCINATION_TIPS = [
  'Rassurer l’enfant avec un câlin et des mots doux.',
  'Apporter le carnet de santé.',
  'Prévoir un moment calme après le vaccin.',
  'Toujours suivre l’avis de votre pédiatre.',
];

export const BLOOD_GROUPS = ['SS', 'SC', 'Sβ-thal', 'AS', 'AC', 'AA'];

export const EDUCATION_ITEMS = [
  {
    id: 'comprendre',
    image: require('../../assets/edu-comprendre-1min.jpg'),
    title: 'La maladie en 1 minute',
    text: 'Globule rond = en bonne santé. Globule faucille = drépanocytose.',
  },
  {
    id: 'rond',
    image: require('../../assets/edu-globule-rond.jpg'),
    title: 'Quand ça circule bien',
    text: 'Les globules ronds et souples passent facilement dans les vaisseaux : pas de douleur.',
  },
  {
    id: 'faucille',
    image: require('../../assets/edu-globule-faucille.jpg'),
    title: 'Quand ça bloque',
    text: 'Les globules en croissant s’agglutinent, la circulation est bloquée : c’est la crise douloureuse.',
  },
];
