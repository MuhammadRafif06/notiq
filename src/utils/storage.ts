import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Note, NoteInput } from '../types/note';

const STORAGE_KEY = '@notes_app/notes';

// Mengambil semua catatan dari memori perangkat
export async function getNotes(): Promise<Note[]> {
  const json = await AsyncStorage.getItem(STORAGE_KEY);
  return json ? (JSON.parse(json) as Note[]) : [];
}

// Antrean agar operasi tulis berjalan satu per satu.
// Tanpa ini, dua ketukan cepat bisa saling menimpa data.
let queue: Promise<unknown> = Promise.resolve();

function changeNotes(change: (notes: Note[]) => Note[]): Promise<Note[]> {
  const task = queue.then(async () => {
    const updated = change(await getNotes());
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  });
  // Jika satu operasi gagal, antrean tetap berlanjut
  queue = task.catch(() => undefined);
  return task;
}

export function addNote(input: NoteInput): Promise<Note[]> {
  const now = Date.now();
  const note: Note = {
    ...input,
    id: `${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: now,
    updatedAt: now,
  };
  return changeNotes((notes) => [note, ...notes]);
}

export function updateNote(id: string, input: NoteInput): Promise<Note[]> {
  return changeNotes((notes) =>
    notes.map((note) =>
      note.id === id ? { ...note, ...input, updatedAt: Date.now() } : note,
    ),
  );
}

// Pin tidak dianggap mengubah isi, jadi updatedAt tidak diperbarui
export function togglePin(id: string): Promise<Note[]> {
  return changeNotes((notes) =>
    notes.map((note) =>
      note.id === id ? { ...note, pinned: !note.pinned } : note,
    ),
  );
}

export function deleteNote(id: string): Promise<Note[]> {
  return changeNotes((notes) => notes.filter((note) => note.id !== id));
}
