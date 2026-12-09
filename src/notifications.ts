// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { plannedNotifications } from './domain/schedule.ts';
import type { AppData } from './domain/types.ts';
import { todayISO } from './labels.ts';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

const CHANNEL = 'reminders';

export async function ensureNotificationPermission(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL, {
        name: 'Υπενθυμίσεις',
        importance: Notifications.AndroidImportance.HIGH,
      });
    }
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    const asked = await Notifications.requestPermissionsAsync();
    return asked.granted;
  } catch {
    return false;
  }
}

// Clears all scheduled reminders and schedules them again from the current data.
export async function rescheduleAll(data: AppData, leadDays: number, hour: number): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    const now = Date.now();
    for (const n of plannedNotifications(data, todayISO(), leadDays)) {
      const [y, m, d] = n.date.split('-').map(Number);
      const when = new Date(y, m - 1, d, hour, 0, 0);
      if (when.getTime() <= now) continue;
      await Notifications.scheduleNotificationAsync({
        content: { title: n.title, body: n.body },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: CHANNEL },
      });
    }
  } catch {
    // Reminders still show inside the app if scheduling fails.
  }
}
