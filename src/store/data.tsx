import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { parseBackup, serializeBackup } from '../domain/backup.ts';
import type { AppData, Entry, Vehicle } from '../domain/types.ts';
import { rescheduleAll } from '../notifications.ts';

const KEY = 'karotseris:data:v1';
const EMPTY: AppData = { vehicles: [], entries: [] };

interface DataContextValue {
  data: AppData;
  ready: boolean;
  saveVehicle: (v: Vehicle) => void; // add or update
  deleteVehicle: (id: string) => void; // also deletes its entries
  addEntry: (e: Entry) => void;
  deleteEntry: (id: string) => void;
  replaceAll: (d: AppData) => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const loaded = raw ? parseBackup(raw) : null;
        if (loaded) setData(loaded);
      })
      .finally(() => setReady(true));
  }, []);

  // Save and reschedule reminders after every change (only once loading finished).
  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEY, serializeBackup(data)).catch(() => {});
    rescheduleAll(data);
  }, [data, ready]);

  const value: DataContextValue = {
    data,
    ready,
    saveVehicle: (v) =>
      setData((d) => ({
        ...d,
        vehicles: d.vehicles.some((x) => x.id === v.id) ? d.vehicles.map((x) => (x.id === v.id ? v : x)) : [...d.vehicles, v],
      })),
    deleteVehicle: (id) =>
      setData((d) => ({ vehicles: d.vehicles.filter((v) => v.id !== id), entries: d.entries.filter((e) => e.vehicleId !== id) })),
    addEntry: (e) => setData((d) => ({ ...d, entries: [...d.entries, e] })),
    deleteEntry: (id) => setData((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== id) })),
    replaceAll: (d) => setData(d),
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
