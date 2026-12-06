import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { VACCINATION_SCHEDULE } from './data/content';

export type ChildProfile = {
  id: string;
  name: string;
  age: string;
  bloodGroup: string;
  doctorPhone: string;
  photoUri?: string;
};

export type CrisisEntry = {
  id: string;
  date: string;
  pain: number;
  durationMinutes: number;
  locations?: string[];
  location?: string;
  symptoms: string[];
  notes: string;
  tags: string[];
  mood: string;
};

export type DayHydration = {
  date: string;
  glasses: number;
  mood: string;
};

export type VaccineStatus = {
  done: boolean;
  date?: string;
};

export type Appointment = {
  id: string;
  date: string; // ISO
  time: string; // HH:MM
  place: string;
  doctor: string;
  reason: string;
  done: boolean;
};

export type Consultation = {
  id: string;
  date: string; // ISO
  doctor: string;
  place: string;
  reason: string;
  summary: string;
  weightKg: string;
  heightCm: string;
};

export type Treatment = {
  id: string;
  name: string;
  dose: string;
  times: string[]; // HH:MM
  notes: string;
  active: boolean;
  takenDates: string[]; // dates (AAAA-MM-JJ) où le traitement a été pris
  prescriptionUri?: string; // photo de l’ordonnance
};

const KEYS = {
  onboarded: 'myrcare.onboarded',
  children: 'myrcare.children',
  activeChild: 'myrcare.activeChild',
  migrated: 'myrcare.migrated',
  profile: 'myrcare.profile',
  crisis: 'myrcare.crisis',
  hydration: 'myrcare.hydration',
  vaccines: 'myrcare.vaccines',
  appointments: 'myrcare.appointments',
  consultations: 'myrcare.consultations',
  treatments: 'myrcare.treatments',
};

/* Suffixes des données à séparer par enfant. */
const DATA_SUFFIXES = [
  'crisis',
  'hydration',
  'vaccines',
  'appointments',
  'consultations',
  'treatments',
  'medical',
] as const;

export const todayKey = () => new Date().toISOString().slice(0, 10);

export function newId() {
  return `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

/* Les écrans sont montés en même temps : une écriture dans un écran doit
   rafraîchir la valeur dans les autres (sinon le tableau de bord reste figé). */
const keyListeners = new Map<string, Set<() => void>>();

function subscribeKey(key: string, listener: () => void) {
  let set = keyListeners.get(key);
  if (!set) {
    set = new Set();
    keyListeners.set(key, set);
  }
  set.add(listener);
  return () => {
    set?.delete(listener);
  };
}

function notifyKey(key: string) {
  keyListeners.get(key)?.forEach((listener) => listener());
}

function useStored<T>(key: string, fallback: T): [T, (value: T) => void, boolean] {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const load = () =>
      AsyncStorage.getItem(key)
        .then((raw) => {
          if (active && raw) setValue(JSON.parse(raw) as T);
        })
        .catch(() => undefined);

    load().finally(() => {
      if (active) setReady(true);
    });
    const unsubscribe = subscribeKey(key, load);
    return () => {
      active = false;
      unsubscribe();
    };
  }, [key]);

  const update = useCallback(
    (next: T) => {
      setValue(next);
      AsyncStorage.setItem(key, JSON.stringify(next))
        .catch(() => undefined)
        .finally(() => notifyKey(key));
    },
    [key]
  );

  return [value, update, ready];
}

export const DEFAULT_PROFILE: ChildProfile = {
  id: '',
  name: '',
  age: '',
  bloodGroup: 'SS',
  doctorPhone: '',
};

/* ------------------------------------------------------------------ */
/* Multi-enfants : chaque enfant possède son profil et ses données.    */
/* ------------------------------------------------------------------ */

type ChildContextValue = {
  ready: boolean;
  children: ChildProfile[];
  activeId: string;
  activeChild: ChildProfile; // DEFAULT_PROFILE si aucun enfant
  setActiveId: (id: string) => void;
  addChild: (profile: Omit<ChildProfile, 'id'>) => string;
  updateChild: (id: string, patch: Partial<ChildProfile>) => void;
  removeChild: (id: string) => void;
};

const ChildContext = createContext<ChildContextValue | null>(null);

export function ChildProvider({ children: node }: { children: ReactNode }) {
  const [list, setList] = useState<ChildProfile[]>([]);
  const [activeId, setActiveIdState] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [rawList, rawActive, rawMigrated] = await Promise.all([
          AsyncStorage.getItem(KEYS.children),
          AsyncStorage.getItem(KEYS.activeChild),
          AsyncStorage.getItem(KEYS.migrated),
        ]);

        let children: ChildProfile[] = rawList ? (JSON.parse(rawList) as ChildProfile[]) : [];
        let active = rawActive ?? '';

        if (rawMigrated !== 'true') {
          /* Un seul profil existait avant la mise à jour : il devient le
             premier enfant, et ses données lui sont rattachées. */
          if (children.length === 0) {
            const rawOld = await AsyncStorage.getItem(KEYS.profile);
            if (rawOld) {
              const old = JSON.parse(rawOld) as ChildProfile;
              if (old.name) {
                children = [{ ...old, id: 'child-1' }];
                active = 'child-1';
              }
            }
          }
          if (children.length > 0) {
            for (const suffix of DATA_SUFFIXES) {
              const oldRaw = await AsyncStorage.getItem(`myrcare.${suffix}`);
              if (oldRaw) {
                const newKey = `myrcare.${suffix}.${children[0].id}`;
                const existing = await AsyncStorage.getItem(newKey);
                if (!existing) await AsyncStorage.setItem(newKey, oldRaw);
              }
            }
            await AsyncStorage.setItem(KEYS.children, JSON.stringify(children));
            await AsyncStorage.setItem(KEYS.activeChild, active || children[0].id);
          }
          await AsyncStorage.setItem(KEYS.migrated, 'true');
        }

        if (!cancelled) {
          setList(children);
          setActiveIdState(active || children[0]?.id || '');
        }
      } catch {
        // en cas d'échec de lecture, on repart sur une liste vide
      }
      if (!cancelled) setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const persist = useCallback((nextList: ChildProfile[], nextActive: string) => {
    AsyncStorage.setItem(KEYS.children, JSON.stringify(nextList)).catch(() => undefined);
    AsyncStorage.setItem(KEYS.activeChild, nextActive).catch(() => undefined);
  }, []);

  const setActiveId = useCallback(
    (id: string) => {
      setActiveIdState(id);
      persist(list, id);
    },
    [list, persist]
  );

  const addChild = useCallback(
    (profile: Omit<ChildProfile, 'id'>) => {
      const child: ChildProfile = { ...profile, id: `child-${Date.now()}` };
      const nextList = [...list, child];
      setList(nextList);
      setActiveIdState(child.id);
      persist(nextList, child.id);
      return child.id;
    },
    [list, persist]
  );

  const updateChild = useCallback(
    (id: string, patch: Partial<ChildProfile>) => {
      const nextList = list.map((child) => (child.id === id ? { ...child, ...patch } : child));
      setList(nextList);
      persist(nextList, activeId);
    },
    [list, activeId, persist]
  );

  const removeChild = useCallback(
    (id: string) => {
      const nextList = list.filter((child) => child.id !== id);
      const nextActive = activeId === id ? nextList[0]?.id ?? '' : activeId;
      setList(nextList);
      setActiveIdState(nextActive);
      persist(nextList, nextActive);
    },
    [list, activeId, persist]
  );

  const value = useMemo<ChildContextValue>(
    () => ({
      ready,
      children: list,
      activeId,
      activeChild: list.find((child) => child.id === activeId) ?? DEFAULT_PROFILE,
      setActiveId,
      addChild,
      updateChild,
      removeChild,
    }),
    [ready, list, activeId, setActiveId, addChild, updateChild, removeChild]
  );

  return <ChildContext.Provider value={value}>{node}</ChildContext.Provider>;
}

export function useChild(): ChildContextValue {
  const ctx = useContext(ChildContext);
  if (!ctx) {
    throw new Error('useChild doit être utilisé dans ChildProvider');
  }
  return ctx;
}

/* Même signature qu’avant : les écrans continuent de lire et d’écrire
   le profil de l’enfant actif sans rien changer. */
export function useProfile(): [ChildProfile, (value: ChildProfile) => void] {
  const { activeChild, activeId, updateChild } = useChild();
  const setProfile = useCallback(
    (value: ChildProfile) => {
      updateChild(activeId, value);
    },
    [activeId, updateChild]
  );
  return [activeChild, setProfile];
}

export function useOnboarded() {
  return useStored<boolean>(KEYS.onboarded, false);
}

/* Rappels : tous facultatifs, l'utilisateur choisit ce qu'il reçoit. */
export type RemindersSettings = {
  hydration: boolean;
  meds: boolean;
  appointments: boolean;
};

export const DEFAULT_REMINDERS: RemindersSettings = {
  hydration: false,
  meds: false,
  appointments: false,
};

export function useRemindersSettings() {
  return useStored<RemindersSettings>('myrcare.reminders', DEFAULT_REMINDERS);
}

/* Les données sont rangées par enfant : la clé change quand on change
   d’enfant actif, les hooks rechargent donc automatiquement. */
function useChildKey(suffix: string) {
  const { activeId } = useChild();
  return `myrcare.${suffix}.${activeId || 'none'}`;
}

export function useCrisisEntries() {
  return useStored<CrisisEntry[]>(useChildKey('crisis'), []);
}

export function useHydration() {
  const [days, setDays, ready] = useStored<Record<string, DayHydration>>(useChildKey('hydration'), {});

  const today = days[todayKey()] ?? { date: todayKey(), glasses: 0, mood: '' };

  const setToday = useCallback(
    (next: DayHydration) => {
      setDays({ ...days, [todayKey()]: next });
    },
    [days, setDays]
  );

  return { days, today, setToday, ready };
}

export type VaccinesMap = Record<string, VaccineStatus>;

export function useVaccines() {
  const [map, setMap, ready] = useStored<VaccinesMap>(useChildKey('vaccines'), {});

  const setStatus = useCallback(
    (id: string, status: VaccineStatus) => {
      setMap({ ...map, [id]: status });
    },
    [map, setMap]
  );

  return { map, setStatus, ready };
}

export function useAppointments() {
  return useStored<Appointment[]>(useChildKey('appointments'), []);
}

export function useConsultations() {
  return useStored<Consultation[]>(useChildKey('consultations'), []);
}

export function useTreatments() {
  return useStored<Treatment[]>(useChildKey('treatments'), []);
}

export function seedVaccineId(index: number) {
  return `vaccine-${index}`;
}

export const VACCINE_SEEDS = VACCINATION_SCHEDULE.map((item, index) => ({
  id: seedVaccineId(index),
  ...item,
}));

export type Transfusion = { id: string; date: string; place: string };
export type HemoglobinEntry = { id: string; date: string; value: string };
export type MedicalFollowUp = {
  transfusions: Transfusion[];
  hemoglobines: HemoglobinEntry[];
  weightKg: string;
  heightCm: string;
  mesuresDate: string;
};
export const DEFAULT_MEDICAL: MedicalFollowUp = {
  transfusions: [],
  hemoglobines: [],
  weightKg: '',
  heightCm: '',
  mesuresDate: '',
};
export function useMedical() {
  return useStored<MedicalFollowUp>(useChildKey('medical'), DEFAULT_MEDICAL);
}

/* ------------------------------------------------------------------ */
/* Espace rédaction : contenu édité par l’administratrice depuis       */
/* l’application. Ces données sont globales (partagées par tous les    */
/* enfants) : elles ne font donc pas partie de DATA_SUFFIXES, qui ne   */
/* concerne que les données rattachées à un enfant.                    */
/* ------------------------------------------------------------------ */

export type Article = {
  id: string;
  title: string;
  teaser: string;
  paragraphs: string[];
  imageUri?: string; // photo choisie dans la galerie par l’administratrice
};

export type Astuce = {
  title: string;
  text: string;
};

/* Liste d’articles personnalisés : un article dont l’id correspond à
   celui d’un article de EDUCATION_ITEMS le remplace. */
export function useArticles() {
  return useStored<Article[]>('myrcare.articles', []);
}

/* Astuce du mois du bulletin : null tant que l’administratrice n’a rien
   enregistré, l’écran affiche alors BULLETIN.astuce. */
export function useAstuce() {
  return useStored<Astuce | null>('myrcare.bulletinAstuce', null);
}

/* Mode rédaction : activé par le code saisi dans l’écran Profil. */
export function useAdminMode() {
  const [isAdmin, setAdminMode] = useStored<boolean>('myrcare.admin', false);
  return { isAdmin, setAdminMode };
}
