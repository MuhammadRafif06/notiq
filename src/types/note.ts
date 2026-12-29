// Lima warna pastel yang bisa dipilih untuk kartu catatan
export const NOTE_COLORS = {
  purple: '#E9DDF7',
  red: '#FAD2CF',
  yellow: '#FFF4B8',
  green: '#D7F2D3',
  blue: '#D3E5FA',
} as const;

// Tipe nama warna: 'purple' | 'red' | 'yellow' | 'green' | 'blue'
export type NoteColor = keyof typeof NOTE_COLORS;

export interface Note {
  id: string;
  title: string;
  content: string;
  color: NoteColor;
  pinned: boolean;
  createdAt: number; // timestamp dalam milidetik
  updatedAt: number; // timestamp dalam milidetik
}

// Data yang diisi pengguna di form (tanpa id dan tanggal)
export type NoteInput = Pick<Note, 'title' | 'content' | 'color' | 'pinned'>;
