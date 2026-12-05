export const APP_NAME = 'MYR CARE';
export const SLOGAN = 'Une maladie, tous les continents, une seule famille';

export const HYDRATION_GLASS_ML = 150;
export const HYDRATION_GOAL_ML = 1200;

export const MOODS = [
  { id: 'heureuse', label: 'Heureuse', emoji: '😊' },
  { id: 'calme', label: 'Calme', emoji: '🙂' },
  { id: 'fatiguee', label: 'Fatiguée', emoji: '😴' },
  { id: 'triste', label: 'Triste', emoji: '😢' },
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
  { id: 'repos', label: 'Repos', emoji: '🛏️' },
  { id: 'hydratation', label: 'Hydratation', emoji: '💧' },
  { id: 'sommeil', label: 'Sommeil OK', emoji: '🌙' },
  { id: 'medicament', label: 'Médicament pris', emoji: '💊' },
  { id: 'chaleur', label: 'Tenue au chaud', emoji: '🧣' },
] as const;

export const CRISIS_STEPS = [
  {
    emoji: '💧',
    title: "Donne de l'eau",
    text: 'Proposer quelques gorgées d’eau fraîche, doucement.',
  },
  {
    emoji: '🧣',
    title: 'Mets au chaud',
    text: 'Couvrir avec une couverture douce, garder au chaud.',
  },
  {
    emoji: '📞',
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
  { emoji: '💧', title: 'Bois beaucoup d’eau', text: 'Reste bien hydraté(e) toute la journée.' },
  { emoji: '🧥', title: 'Ne prends pas froid', text: 'Habille-toi chaudement, surtout l’hiver.' },
  { emoji: '🛏️', title: 'Repose-toi', text: 'Dors suffisamment et fais des pauses quand tu es fatigué(e).' },
  { emoji: '💊', title: 'Prends ton acide folique', text: 'Suis toujours ton traitement comme prescrit.' },
  { emoji: '🩺', title: 'Va à tes rendez-vous', text: 'Rends visite à ton médecin régulièrement.' },
  { emoji: '🥗', title: 'Mange équilibré', text: 'Fruits, légumes et repas variés pour être fort·e.' },
  { emoji: '🧣', title: 'Protège-toi du froid et du vent', text: 'Couvre-toi bien dehors.' },
  { emoji: '🎈', title: 'Évite les efforts trop intenses', text: 'Joue calmement et écoute ton corps.' },
  { emoji: '🗣️', title: 'Parle à un adulte si tu as mal', text: 'Dis-le à tes parents ou à ton soignant.' },
  { emoji: '😊', title: 'Garde le sourire et pense positif', text: 'Tu es courageux(se) et aimé(e) !' },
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
