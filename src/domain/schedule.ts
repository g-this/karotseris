import type { ISODate } from './dates.ts';
import { upcomingReminders } from './reminders.ts';
import type { AppData } from './types.ts';
import { formatDate, REMINDER_LABEL } from '../labels.ts';

export interface PlannedNotification {
  title: string;
  body: string;
  date: ISODate; // shown at 09:00 local time on this day
}

// Every reminder whose notify day is today or later becomes one notification.
export function plannedNotifications(data: AppData, today: ISODate): PlannedNotification[] {
  const out: PlannedNotification[] = [];
  for (const v of data.vehicles) {
    for (const r of upcomingReminders(v, data.entries, today)) {
      if (r.notifyDate < today) continue;
      const body =
        r.kind === 'roadTax'
          ? `Προθεσμία ${formatDate(r.dueDate)}${r.amount ? ` · €${r.amount}` : ''}`
          : `Λήγει ${formatDate(r.dueDate)}`;
      out.push({ title: `${v.name}: ${REMINDER_LABEL[r.kind]}`, body, date: r.notifyDate });
    }
  }
  return out;
}
