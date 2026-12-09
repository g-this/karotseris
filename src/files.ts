// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { Directory, File, Paths } from 'expo-file-system';

// Copies a picked photo into the app's own storage so it stays after the picker cache is cleared.
export function saveImage(sourceUri: string, id: string): string {
  const dir = new Directory(Paths.document, 'documents');
  if (!dir.exists) dir.create();
  const dest = new File(dir, `${id}.jpg`);
  new File(sourceUri).copy(dest);
  return dest.uri;
}

export function deleteImage(uri: string): void {
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {
    // already gone
  }
}
