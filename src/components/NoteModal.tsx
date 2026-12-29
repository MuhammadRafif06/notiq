import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { NOTE_COLORS, type Note, type NoteColor, type NoteInput } from '../types/note';

interface NoteModalProps {
  note: Note | null; // null berarti membuat catatan baru
  onClose: () => void;
  onSave: (input: NoteInput) => Promise<void>;
  onDelete: (note: Note) => void;
}

const COLOR_KEYS = Object.keys(NOTE_COLORS) as NoteColor[];

export default function NoteModal({ note, onClose, onSave, onDelete }: NoteModalProps) {
  const [title, setTitle] = useState(note?.title ?? '');
  const [content, setContent] = useState(note?.content ?? '');
  const [color, setColor] = useState<NoteColor>(note?.color ?? 'yellow');
  const [pinned, setPinned] = useState(note?.pinned ?? false);
  const [saving, setSaving] = useState(false);

  const hasChanges =
    title !== (note?.title ?? '') ||
    content !== (note?.content ?? '') ||
    color !== (note?.color ?? 'yellow') ||
    pinned !== (note?.pinned ?? false);

  const handleSave = async () => {
    if (!title.trim() && !content.trim()) {
      Alert.alert('Catatan kosong', 'Isi judul atau isi catatan terlebih dahulu.');
      return;
    }
    // Tidak ada yang berubah: tutup saja, tanggal tidak perlu diperbarui
    if (!hasChanges) {
      onClose();
      return;
    }
    setSaving(true);
    await onSave({ title: title.trim(), content: content.trim(), color, pinned });
    setSaving(false);
  };

  // Dipanggil oleh tombol kembali di layar maupun tombol Back Android
  const handleClose = () => {
    if (!hasChanges) {
      onClose();
      return;
    }
    Alert.alert('Buang perubahan?', 'Perubahan belum disimpan.', [
      { text: 'Lanjut mengedit', style: 'cancel' },
      { text: 'Buang', style: 'destructive', onPress: onClose },
    ]);
  };

  return (
    <Modal
      visible
      animationType="slide"
      onRequestClose={handleClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      {/* Modal punya jendela sendiri, jadi butuh SafeAreaProvider sendiri */}
      <SafeAreaProvider>
        <SafeAreaView style={[styles.container, { backgroundColor: NOTE_COLORS[color] }]}>
          <KeyboardAvoidingView style={styles.flex} behavior="padding">
            <View style={styles.toolbar}>
              <Pressable onPress={handleClose} hitSlop={10} accessibilityLabel="Kembali">
                <MaterialCommunityIcons name="arrow-left" size={24} color="#202124" />
              </Pressable>
              <Text style={styles.heading}>{note ? 'Edit Catatan' : 'Catatan Baru'}</Text>
              <Pressable
                onPress={() => setPinned((value) => !value)}
                hitSlop={10}
                accessibilityLabel={pinned ? 'Lepas pin' : 'Sematkan catatan'}
              >
                <MaterialCommunityIcons
                  name={pinned ? 'pin' : 'pin-outline'}
                  size={24}
                  color="#202124"
                />
              </Pressable>
              {note ? (
                <Pressable
                  onPress={() => onDelete(note)}
                  hitSlop={10}
                  accessibilityLabel="Hapus catatan"
                >
                  <MaterialCommunityIcons name="trash-can-outline" size={24} color="#202124" />
                </Pressable>
              ) : null}
              <Pressable onPress={handleSave} disabled={saving} style={styles.saveButton}>
                <Text style={styles.saveText}>Simpan</Text>
              </Pressable>
            </View>

            <ScrollView
              style={styles.flex}
              contentContainerStyle={styles.form}
              keyboardShouldPersistTaps="handled"
            >
              <TextInput
                style={styles.titleInput}
                placeholder="Judul"
                placeholderTextColor="#80868B"
                value={title}
                onChangeText={setTitle}
                multiline
              />
              <TextInput
                style={styles.contentInput}
                placeholder="Tulis catatan..."
                placeholderTextColor="#80868B"
                value={content}
                onChangeText={setContent}
                multiline
                textAlignVertical="top"
                autoFocus={!note}
              />
            </ScrollView>

            <View style={styles.colorRow}>
              {COLOR_KEYS.map((key) => (
                <Pressable
                  key={key}
                  onPress={() => setColor(key)}
                  accessibilityLabel={`Pilih warna ${key}`}
                  style={[
                    styles.colorDot,
                    { backgroundColor: NOTE_COLORS[key] },
                    color === key && styles.colorDotActive,
                  ]}
                >
                  {color === key ? (
                    <MaterialCommunityIcons name="check" size={20} color="#202124" />
                  ) : null}
                </Pressable>
              ))}
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  heading: { flex: 1, fontSize: 18, fontWeight: '600', color: '#202124' },
  saveButton: {
    backgroundColor: '#202124',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  saveText: { color: '#FFFFFF', fontWeight: '600' },
  form: { flexGrow: 1, paddingHorizontal: 16, paddingBottom: 16 },
  titleInput: { fontSize: 22, fontWeight: '600', color: '#202124', paddingHorizontal: 0 },
  contentInput: {
    flexGrow: 1,
    minHeight: 200,
    fontSize: 16,
    lineHeight: 24,
    color: '#202124',
    paddingHorizontal: 0,
  },
  colorRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.08)',
  },
  colorDot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#BDC1C6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorDotActive: { borderWidth: 2, borderColor: '#202124' },
});
