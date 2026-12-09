// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { parseBackup, serializeBackup } from '../domain/backup.ts';
import type { AppData, DocumentItem, Entry, Vehicle } from '../domain/types.ts';
import { deleteImage } from '../files.ts';
import { rescheduleAll } from '../notifications.ts';
import { useSettings } from './settings.tsx';

const KEY = 'karotseris:data:v1';
const EMPTY: AppData = { vehicles: [], entries: [], documents: [] };

interface DataContextValue {
  data: AppData;
  ready: boolean;
  selectedId: string | null; // vehicle selected on Home (used by the + button)
  setSelectedId: (id: string) => void;
  saveVehicle: (v: Vehicle) => void; // add or update
  deleteVehicle: (id: string) => void; // also deletes its entries and documents
  saveEntry: (e: Entry) => void; // add or update
  deleteEntry: (id: string) => void;
  addDocument: (d: DocumentItem) => void;
  deleteDocument: (id: string) => void;
  setLicenseExpiry: (iso: string | undefined) => void;
  replaceAll: (d: AppData) => void;
}

const DataContext = createContext<DataContextValue | null>(null);

const upsert = <T extends { id: string }>(list: T[], item: T): T[] =>
  list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item];

export function DataProvider({ children }: { children: ReactNode }) {
  const { leadDays, notifyHour, ready: settingsReady } = useSettings();
  const [data, setData] = useState<AppData>(EMPTY);
  const [ready, setReady] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const loaded = raw ? parseBackup(raw) : null;
        if (loaded) setData(loaded);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  // Save after every change (only once loading finished).
  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, serializeBackup(data)).catch(() => {});
  }, [data, ready]);

  // Reschedule notifications when data or reminder settings change.
  useEffect(() => {
    if (ready && settingsReady) rescheduleAll(data, leadDays, notifyHour);
  }, [data, ready, settingsReady, leadDays, notifyHour]);

  const docs = data.documents ?? [];

  const value: DataContextValue = {
    data,
    ready,
    selectedId,
    setSelectedId,
    saveVehicle: (v) => setData((d) => ({ ...d, vehicles: upsert(d.vehicles, v) })),
    deleteVehicle: (id) => {
      docs.filter((x) => x.vehicleId === id).forEach((x) => deleteImage(x.uri));
      setData((d) => ({
        ...d,
        vehicles: d.vehicles.filter((v) => v.id !== id),
        entries: d.entries.filter((e) => e.vehicleId !== id),
        documents: (d.documents ?? []).filter((x) => x.vehicleId !== id),
      }));
    },
    saveEntry: (e) => setData((d) => ({ ...d, entries: upsert(d.entries, e) })),
    deleteEntry: (id) => setData((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== id) })),
    addDocument: (doc) => setData((d) => ({ ...d, documents: [...(d.documents ?? []), doc] })),
    deleteDocument: (id) => {
      const doc = docs.find((x) => x.id === id);
      if (doc) deleteImage(doc.uri);
      setData((d) => ({ ...d, documents: (d.documents ?? []).filter((x) => x.id !== id) }));
    },
    setLicenseExpiry: (iso) => setData((d) => ({ ...d, licenseExpiry: iso })),
    replaceAll: (d) => setData({ documents: [], ...d }),
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
