import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import NoteCard from './src/components/NoteCard';
import NoteModal from './src/components/NoteModal';
import type { Note, NoteInput } from './src/types/note';
import { addNote, deleteNote, getNotes, togglePin, updateNote } from './src/utils/storage';

function NotesScreen() {
  const insets = useSafeAreaInsets();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [editorVisible, setEditorVisible] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);

  // Muat catatan sekali saat aplikasi dibuka
  useEffect(() => {
    getNotes()
      .then(setNotes)
      .catch(() => Alert.alert('Gagal', 'Catatan tidak bisa dimuat.'))
      .finally(() => setLoading(false));
  }, []);

  const openEditor = (note: Note | null) => {
    setSelectedNote(note);
    setEditorVisible(true);
  };

  const closeEditor = () => setEditorVisible(false);

  const handleSave = async (input: NoteInput) => {
    try {
      const updated = selectedNote
        ? await updateNote(selectedNote.id, input)
        : await addNote(input);
      setNotes(updated);
      closeEditor();
    } catch {
      Alert.alert('Gagal', 'Catatan tidak bisa disimpan.');
    }
  };

  const handleTogglePin = async (note: Note) => {
    try {
      setNotes(await togglePin(note.id));
    } catch {
      Alert.alert('Gagal', 'Pin tidak bisa diubah.');
    }
  };

  const handleDelete = (note: Note) => {
    Alert.alert('Hapus catatan?', `"${note.title || 'Tanpa judul'}" akan dihapus permanen.`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            setNotes(await deleteNote(note.id));
            closeEditor();
          } catch {
            Alert.alert('Gagal', 'Catatan tidak bisa dihapus.');
          }
        },
      },
    ]);
  };

  // Filter berdasarkan judul atau isi, lalu urutkan dari yang terbaru
  const keyword = query.trim().toLowerCase();
  const visibleNotes = notes
    .filter(
      (note) =>
        note.title.toLowerCase().includes(keyword) ||
        note.content.toLowerCase().includes(keyword),
    )
    .sort((a, b) => b.updatedAt - a.updatedAt);

  const pinnedNotes = visibleNotes.filter((note) => note.pinned);
  const otherNotes = visibleNotes.filter((note) => !note.pinned);

  // Tata letak dua kolom ala Google Keep
  const renderGrid = (items: Note[]) => (
    <View style={styles.grid}>
      {[0, 1].map((column) => (
        <View key={column} style={styles.column}>
          {items
            .filter((_, index) => index % 2 === column)
            .map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onPress={openEditor}
                onTogglePin={handleTogglePin}
                onDelete={handleDelete}
              />
            ))}
        </View>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.searchBar}>
        <MaterialCommunityIcons name="magnify" size={22} color="#5F6368" />
        <TextInput
          style={styles.searchInput}
          placeholder="Cari catatan"
          placeholderTextColor="#80868B"
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityLabel="Hapus pencarian">
            <MaterialCommunityIcons name="close" size={22} color="#5F6368" />
          </Pressable>
        ) : null}
      </View>

      {loading ? (
        <ActivityIndicator style={styles.center} size="large" color="#202124" />
      ) : visibleNotes.length === 0 ? (
        <View style={styles.center}>
          <MaterialCommunityIcons name="notebook-outline" size={72} color="#DADCE0" />
          <Text style={styles.emptyText}>
            {keyword ? 'Catatan tidak ditemukan' : 'Belum ada catatan'}
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled">
          {pinnedNotes.length > 0 ? (
            <>
              <Text style={styles.sectionTitle}>DISEMATKAN</Text>
              {renderGrid(pinnedNotes)}
              {otherNotes.length > 0 ? <Text style={styles.sectionTitle}>LAINNYA</Text> : null}
            </>
          ) : null}
          {renderGrid(otherNotes)}
        </ScrollView>
      )}

      <Pressable
        onPress={() => openEditor(null)}
        accessibilityLabel="Tambah catatan"
        style={({ pressed }) => [
          styles.fab,
          { bottom: insets.bottom + 20 },
          pressed && styles.fabPressed,
        ]}
      >
        <MaterialCommunityIcons name="plus" size={30} color="#FFFFFF" />
      </Pressable>

      {editorVisible ? (
        <NoteModal
          note={selectedNote}
          onClose={closeEditor}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      ) : null}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <NotesScreen />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 12,
    marginVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 28,
    backgroundColor: '#F1F3F4',
  },
  searchInput: { flex: 1, height: 48, fontSize: 16, color: '#202124' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyText: { fontSize: 16, color: '#80868B' },
  list: { paddingHorizontal: 8, paddingTop: 4, paddingBottom: 100 },
  sectionTitle: {
    marginHorizontal: 8,
    marginVertical: 8,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#5F6368',
  },
  grid: { flexDirection: 'row', gap: 8 },
  column: { flex: 1 },
  fab: {
    position: 'absolute',
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#202124',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  fabPressed: { opacity: 0.8 },
});
