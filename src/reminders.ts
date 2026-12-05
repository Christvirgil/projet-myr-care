import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import {
  useAppointments,
  useChild,
  useProfile,
  useRemindersSettings,
  useTreatments,
  type Appointment,
  type RemindersSettings,
  type Treatment,
} from './store';

/* Rappels discrets : bannières sans son, jamais intrusives. */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

async function ensurePermission(): Promise<boolean> {
  try {
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    const asked = await Notifications.requestPermissionsAsync();
    return asked.granted;
  } catch {
    return false;
  }
}

async function scheduleDaily(hour: number, minute: number, title: string, body: string) {
  await Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute },
  });
}

/* Recrée tous les rappels à partir des réglages et des données actuelles. */
export async function syncReminders(
  settings: RemindersSettings,
  treatments: Treatment[],
  appointments: Appointment[],
  childName: string
): Promise<boolean> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!settings.hydration && !settings.meds && !settings.appointments) return true;
    if (!(await ensurePermission())) return false;

    const who = childName ? ` pour ${childName}` : '';

    if (settings.hydration) {
      await scheduleDaily(10, 0, 'Petit rappel hydratation', `Un verre d’eau${who} ? Chaque goutte compte.`);
      await scheduleDaily(16, 0, 'Après-midi bien arrosé ?', `Pensez au verre d’eau${who} pour tenir jusqu’au soir.`);
    }

    if (settings.meds) {
      for (const treatment of treatments.filter((t) => t.active)) {
        for (const time of treatment.times) {
          const [hour, minute] = time.split(':').map(Number);
          if (Number.isNaN(hour) || Number.isNaN(minute)) continue;
          await scheduleDaily(
            hour,
            minute,
            `Médicament : ${treatment.name}`,
            `Il est l’heure de la prise de ${treatment.name}${treatment.dose ? ` (${treatment.dose})` : ''}.`
          );
        }
      }
    }

    if (settings.appointments) {
      for (const appointment of appointments.filter((a) => !a.done)) {
        const when = new Date(`${appointment.date}T${appointment.time || '09:00'}:00`);
        if (Number.isNaN(when.getTime())) continue;
        const eve = new Date(when.getTime() - 86400000);
        eve.setHours(18, 0, 0, 0);
        if (eve.getTime() <= Date.now()) continue;
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Rendez-vous demain',
            body: `${appointment.reason || appointment.doctor || 'Consultation'}${
              appointment.place ? ` — ${appointment.place}` : ''
            }.`,
          },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: eve },
        });
      }
    }
    return true;
  } catch {
    return false;
  }
}

/* Synchronise silencieusement les rappels quand les réglages,
   les traitements ou les rendez-vous changent. */
export function ReminderSync() {
  const [settings] = useRemindersSettings();
  const [treatments] = useTreatments();
  const [appointments] = useAppointments();
  const [profile] = useProfile();
  const { ready } = useChild();
  const inFlight = useRef(false);

  useEffect(() => {
    if (!ready || inFlight.current) return;
    inFlight.current = true;
    syncReminders(settings, treatments, appointments, profile.name)
      .catch(() => undefined)
      .finally(() => {
        inFlight.current = false;
      });
  }, [settings, treatments, appointments, profile.name, ready]);

  return null;
}
