import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ChildProfile = {
  name: string;
  age: string;
  bloodGroup: string;
  doctorPhone: string;
};

export type CrisisEntry = {
  id: string;
  date: string;
  pain: number;
  notes: string;
  tags: string[];
  mood: string;
};

export type DayHydration = {
  date: string;
  glasses: number;
  mood: string;
};

const KEYS = {
  profile: 'myrcare.profile',
  crisis: 'myrcare.crisis',
  hydration: 'myrcare.hydration',
};

export const todayKey = () => new Date().toISOString().slice(0, 10);

function useStored<T>(key: string, fallback: T): [T, (value: T) => void, boolean] {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (active && raw) setValue(JSON.parse(raw) as T);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, [key]);

  const update = useCallback(
    (next: T) => {
      setValue(next);
      AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => undefined);
    },
    [key]
  );

  return [value, update, ready];
}

export const DEFAULT_PROFILE: ChildProfile = {
  name: 'Lina',
  age: '5 ans',
  bloodGroup: 'SS',
  doctorPhone: '',
};

export function useProfile() {
  return useStored<ChildProfile>(KEYS.profile, DEFAULT_PROFILE);
}

export function useCrisisEntries() {
  return useStored<CrisisEntry[]>(KEYS.crisis, []);
}

export function useHydration() {
  const [days, setDays, ready] = useStored<Record<string, DayHydration>>(KEYS.hydration, {});

  const today = days[todayKey()] ?? { date: todayKey(), glasses: 0, mood: '' };

  const setToday = useCallback(
    (next: DayHydration) => {
      setDays({ ...days, [todayKey()]: next });
    },
    [days, setDays]
  );

  return { today, setToday, ready };
}
