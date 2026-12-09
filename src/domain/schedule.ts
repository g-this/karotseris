// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { addDays, type ISODate } from './dates.ts';
import { upcomingReminders } from './reminders.ts';
import { LICENSE_NOTIFY_DAYS, NOTIFY_DAYS_BEFORE } from './rules.ts';
import type { AppData } from './types.ts';
import { formatDate, reminderTitle } from '../labels.ts';

export interface PlannedNotification {
  title: string;
  body: string;
  date: ISODate; // shown at the user's chosen hour on this day
}

// Every reminder whose notify day is today or later becomes one notification.
export function plannedNotifications(data: AppData, today: ISODate, leadDays: number = NOTIFY_DAYS_BEFORE): PlannedNotification[] {
  const out: PlannedNotification[] = [];
  for (const v of data.vehicles) {
    for (const r of upcomingReminders(v, data.entries, today, leadDays)) {
      if (r.notifyDate < today) continue;
      const body =
        r.kind === 'roadTax'
          ? `Προθεσμία ${formatDate(r.dueDate)}${r.amount ? ` · €${r.amount}` : ''}`
          : `Λήγει ${formatDate(r.dueDate)}`;
      out.push({ title: `${v.name}: ${reminderTitle(r)}`, body, date: r.notifyDate });
    }
  }
  if (data.licenseExpiry) {
    const date = addDays(data.licenseExpiry, -LICENSE_NOTIFY_DAYS);
    if (date >= today) {
      out.push({ title: 'Δίπλωμα οδήγησης', body: `Λήγει ${formatDate(data.licenseExpiry)} · ξεκίνα την ανανέωση`, date });
    }
  }
  return out;
}
