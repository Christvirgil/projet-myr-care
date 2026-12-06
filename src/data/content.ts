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

export type EducationArticle = {
  id: string;
  title: string;
  teaser: string;
  image?: number;
  paragraphs: string[];
};

export const EDUCATION_ITEMS: EducationArticle[] = [
  {
    id: 'comprendre',
    image: require('../../assets/edu-comprendre-1min.jpg'),
    title: 'La maladie en 1 minute',
    teaser: 'Globule rond = en bonne santé. Globule faucille = drépanocytose.',
    paragraphs: [
      'Dans le sang, les globules rouges transportent l’oxygène partout dans le corps.',
      'Normalement, ils sont ronds et souples : ils glissent facilement dans les vaisseaux.',
      'Chez un enfant drépanocytaire, certains globules deviennent durs et prennent la forme d’une faucille.',
      'Ces globules en faucille se bloquent et manquent d’oxygène : c’est ce qui provoque la douleur et la fatigue.',
      'La drépanocytose se vit toute la vie, mais avec les bons réflexes, l’enfant grandit bien.',
    ],
  },
  {
    id: 'rond',
    image: require('../../assets/edu-globule-rond.jpg'),
    title: 'Quand ça circule bien',
    teaser: 'Les globules ronds et souples passent facilement dans les vaisseaux : pas de douleur.',
    paragraphs: [
      'Un globule rond est souple comme un petit ballon : il se déforme pour passer partout.',
      'Quand l’enfant est bien hydraté, au chaud et reposé, le sang circule bien.',
      'Résultat : pas de douleur, de l’énergie pour jouer et pour apprendre.',
      'Ces moments-là sont précieux : notez ce qui a bien marché dans le journal de l’application.',
    ],
  },
  {
    id: 'faucille',
    image: require('../../assets/edu-globule-faucille.jpg'),
    title: 'Quand ça bloque',
    teaser: 'Les globules en croissant s’agglutinent, la circulation est bloquée : c’est la crise douloureuse.',
    paragraphs: [
      'Quand il manque d’oxygène, le globule se déforme et durcit en forme de croissant.',
      'Les globules en croissant s’accumulent et bouchent les petits vaisseaux, comme un embouteillage.',
      'Le sang ne passe plus : l’endroit devient douloureux, souvent dans les mains, les pieds, le dos ou le ventre.',
      'C’est la crise douloureuse. Elle se calme avec de l’eau, de la chaleur douce, du repos et le traitement du médecin.',
      'Si la fièvre monte ou que l’enfant est très pâle, consultez sans attendre.',
    ],
  },
  {
    id: 'transmission',
    image: require('../../assets/edu-transmission.jpg'),
    title: 'Comment la maladie se transmet',
    teaser: 'La drépanocytose s’hérite des deux parents. Elle ne s’attrape pas et ne se guérit pas par contact.',
    paragraphs: [
      'La drépanocytose est une maladie héréditaire : elle passe des parents à l’enfant dans les gènes.',
      'Un parent porteur dit « AS » transmet le gène sans être malade. Un enfant « SS » a la maladie.',
      'Si personne n’a expliqué votre résultat de sang, demandez-le lors d’une consultation : c’est votre droit.',
      'La maladie ne s’attrape pas en touchant quelqu’un, ne se mange pas et ne vient pas d’un sort.',
      'Connaître sa famille, c’est mieux préparer les prochaines grossesses avec un conseil génétique.',
    ],
  },
  {
    id: 'crise',
    image: require('../../assets/edu-crise.jpg'),
    title: 'Reconnaître une crise',
    teaser: 'Douleur, gonflement, fatigue soudaine : les signes à ne pas laisser attendre.',
    paragraphs: [
      'Un bébé ou un enfant qui pleure, refuse de bouger une main ou un pied : regardez s’il est gonflé.',
      'Douleur dans le dos, le ventre ou la poitrine : c’est le signe le plus fréquent d’une crise.',
      'Fatigue soudaine, pâleur des lèvres ou des paumes, jaunisse des yeux : le sang manque de globules.',
      'Fièvre : chez un enfant drépanocytaire, la fièvre est toujours une urgence à consulter.',
      'Notez chaque crise dans le journal : ce qui s’est passé avant (froid, effort, manque d’eau) vous aide à éviter la prochaine.',
    ],
  },
  {
    id: 'hydratation',
    image: require('../../assets/edu-hydratation.jpg'),
    title: 'L’eau, premier médicament',
    teaser: 'Bien boire tous les jours éloigne les crises, même sans soif.',
    paragraphs: [
      'Un enfant bien hydraté a un sang plus fluide : les globules passent mieux.',
      'Faites boire régulièrement, sans attendre que l’enfant réclame : il oublie en jouant.',
      'Visez environ 8 verres d’eau par jour, plus s’il fait chaud, après le sport ou pendant une crise.',
      'Gardez une gourde toujours à portée de main, à la maison et à l’école.',
      'L’eau est le meilleur choix : évitez les sodas très sucrés et les boissons glacées.',
    ],
  },
  {
    id: 'temperature',
    image: require('../../assets/edu-temperature.jpg'),
    title: 'Froid et chaleur, les ennemis discrets',
    teaser: 'Le froid et la chaleur déclenchent des crises. Deux gestes simples suffisent.',
    paragraphs: [
      'Le froid durcit les globules : couvrez bien les mains, les pieds et la tête, même pour une courte sortie.',
      'Attention aux climatisations qui soufflent directement sur l’enfant et aux bains trop froids.',
      'La forte chaleur fait perdre l’eau du corps : proposez à boire encore plus souvent.',
      'Évitez le soleil de midi et ne laissez jamais l’enfant dans une voiture au soleil.',
      'Habillez-le en couches légères quand il fait chaud : facile à ajouter ou retirer.',
    ],
  },
  {
    id: 'traitements',
    image: require('../../assets/edu-traitements.jpg'),
    title: 'Les traitements qui aident',
    teaser: 'Acide folique, hydroxyurée, vaccins et suivi : chaque traitement a un rôle.',
    paragraphs: [
      'L’acide folique aide le corps à fabriquer du sang : souvent un petit comprimé chaque jour.',
      'L’hydroxyurée réduit les crises chez beaucoup d’enfants : jamais sans avis du médecin.',
      'Les vaccins protègent des infections graves : suivez le calendrier sans sauter de dose.',
      'Parfois, des transfusions sont nécessaires : elles apportent des globules ronds tout neufs.',
      'Ne changez jamais les doses tout seul : notez vos questions et posez-les au prochain rendez-vous.',
    ],
  },
  {
    id: 'ecole',
    image: require('../../assets/edu-ecole.jpg'),
    title: 'Une vie d’enfant normale',
    teaser: 'École, jeux, amis : la drépanocytose ne doit pas fermer les portes.',
    paragraphs: [
      'Un enfant drépanocytaire peut aller à l’école comme les autres, avec quelques précautions.',
      'Prévenez l’enseignant : l’enfant doit pouvoir boire, aller aux toilettes et se reposer quand il en a besoin.',
      'Il ne doit pas s’asseoir près de la fenêtre ouverte ni rester dehors en tenue légère par temps froid.',
      'Évitez les cours intensifs d’effort : mieux vaut nager calmement ou marcher que courir longtemps.',
      'Expliquez la maladie simplement à l’enfant : comprendre, c’est déjà se protéger.',
    ],
  },
  {
    id: 'idees-fausses',
    image: require('../../assets/edu-idees-fausses.jpg'),
    title: 'Les idées fausses à oublier',
    teaser: 'Non, la drépanocytose n’est pas un sort, une punition ni une fatalité.',
    paragraphs: [
      '« C’est la faute de la maman » : faux. Le gène vient des deux parents, à parts égales.',
      '« L’enfant ne fera rien de sa vie » : faux. Avec un bon suivi, il étudie, travaille et fonde une famille.',
      '« Les plantes guérissent la maladie » : attention. Aucune plante ne remplace le traitement du médecin.',
      '« Il faut cacher la maladie » : non. L’entourage informé protège mieux l’enfant.',
      'Parlez-en avec l’association Espoir de Vivre : d’autres mamans ont vécu les mêmes doutes.',
    ],
  },
];

/* Crédits des photos d’articles (Wikimedia Commons, licences libres). */
export const PHOTO_CREDITS = [
  'Globules en faucille : SpicyMilkBoy — CC BY-SA 4.0',
  'Le médecin et la maman : Jean-Alexandre Allais / Wellcome — CC BY 4.0',
  'Verre d’eau : Dr Jean Fortunet — CC BY-SA 3.0',
  'Enfant bien couvert : Shixart1985 — CC BY 2.0',
  'Comprimés : Ragesoss — CC BY-SA 3.0',
  'École au Bénin : Thomas Dorn / Communautés européennes — CC BY 4.0',
  'Discussion communautaire : Mark Myles Mugambi — CC BY-SA 4.0',
];

/* Bulletin d’info des Mamans Guerrières : page façon journal, à faire évoluer à chaque édition. */
export type BulletinRubrique = {
  icon: 'megaphone' | 'bulb' | 'chatbubbles' | 'heart' | 'ribbon' | 'newspaper';
  title: string;
  text: string;
};

export const BULLETIN = {
  number: 'Numéro 1',
  date: 'Décembre 2026',
  community: 'Mamans Guerrières',
  edito: {
    title: 'Le mot de l’équipe',
    paragraphs: [
      'Chères mamans guerrières, ce bulletin est le vôtre : il rassemble ce que vous vivez, ce que vous demandez et ce qui vous aide au quotidien.',
      'Ensemble, nous avons appris à reconnaître les crises, à hydrater, à couvrir, à rassurer. Continuez : chaque petit geste protège votre enfant.',
    ],
  },
  rubriques: [
    {
      icon: 'newspaper' as const,
      title: 'La maladie autrement',
      text:
        'La rubrique « Comprendre la maladie » compte désormais 10 articles : transmission, crises, traitements, école, idées fausses. À lire tranquillement, un article par jour.',
    },
    {
      icon: 'heart' as const,
      title: 'Les mamans témoignent',
      text:
        '« Depuis que je note les crises dans le journal, je vois que les siennes arrivent surtout quand il a joué dehors sans boire. » Merci pour ce partage.',
    },
    {
      icon: 'chatbubbles' as const,
      title: 'La question d’une maman',
      text:
        '« Mon enfant peut-il faire du sport ? » Oui, mais choisissez des activités calmes : marche, nage tranquille. Évitez les efforts longs et intenses, surtout par grand froid ou grande chaleur.',
    },
  ] as BulletinRubrique[],
  astuce: {
    title: 'L’astuce du mois',
    text:
      'La gourde repère-crises : offrez à votre enfant une gourde qu’il choisit lui-même. Il la garde sous la main à l’école et boit sans qu’on le rappelle.',
  },
  agenda: [
    { date: '19 juin', label: 'Journée internationale de la drépanocytose' },
    { date: 'Chaque mois', label: 'Groupe de parole des Mamans Guerrières' },
    { date: 'Sur rendez-vous', label: 'Consultation de suivi pédiatrique' },
  ],
  contact: {
    title: 'Avec l’association Espoir de Vivre',
    text: 'Lutte pour les enfants drépanocytaires, orphelins et handicapés. Rejoignez le groupe : vous n’êtes pas seule.',
  },
};
