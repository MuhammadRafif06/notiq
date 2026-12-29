import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NOTE_COLORS, type Note } from '../types/note';

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

// Contoh hasil: "5 Jan 2026, 09:07"
function formatDate(timestamp: number): string {
  const d = new Date(timestamp);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

interface NoteCardProps {
  note: Note;
  onPress: (note: Note) => void;
  onTogglePin: (note: Note) => void;
  onDelete: (note: Note) => void;
}

export default function NoteCard({ note, onPress, onTogglePin, onDelete }: NoteCardProps) {
  const label = note.updatedAt > note.createdAt ? 'Diubah' : 'Dibuat';

  return (
    <Pressable
      onPress={() => onPress(note)}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: NOTE_COLORS[note.color] },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={2}>
          {note.title || 'Tanpa judul'}
        </Text>
        <Pressable
          onPress={() => onTogglePin(note)}
          hitSlop={10}
          accessibilityLabel={note.pinned ? 'Lepas pin' : 'Sematkan catatan'}
        >
          <MaterialCommunityIcons
            name={note.pinned ? 'pin' : 'pin-outline'}
            size={20}
            color={note.pinned ? '#202124' : '#80868B'}
          />
        </Pressable>
      </View>

      {note.content ? (
        <Text style={styles.content} numberOfLines={8}>
          {note.content}
        </Text>
      ) : null}

      <View style={styles.footer}>
        <Text style={styles.date}>
          {label}
          {'\n'}
          {formatDate(note.updatedAt)}
        </Text>
        <Pressable
          onPress={() => onDelete(note)}
          hitSlop={10}
          accessibilityLabel="Hapus catatan"
        >
          <MaterialCommunityIcons name="trash-can-outline" size={20} color="#5F6368" />
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    padding: 12,
    marginBottom: 8,
  },
  pressed: { opacity: 0.7 },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  title: { flex: 1, fontSize: 16, fontWeight: '600', color: '#202124' },
  content: { marginTop: 8, fontSize: 14, lineHeight: 20, color: '#3C4043' },
  footer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 12,
    gap: 6,
  },
  date: { flex: 1, fontSize: 11, lineHeight: 15, color: '#5F6368' },
});
