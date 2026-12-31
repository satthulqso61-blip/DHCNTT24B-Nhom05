import React, { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { usePreventRemove, type NavigationAction } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import ConfirmModal from '../components/ConfirmModal';
import { useToast } from '../components/Toast';
import { useBooks } from '../context/BookContext';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { theme } from '../theme/theme';
import type { Book } from '../types/book';
import { validateBookForm, type BookFormValues } from '../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'BookFormScreen'>;

const CATEGORIES = [
  'Fiction',
  'Personal Development',
  'Technology',
  'Science',
  'History',
  'Business',
  'Other',
];

function toFormValues(book?: Book): BookFormValues {
  return {
    title: book?.title ?? '',
    author: book?.author ?? '',
    category: book?.category ?? '',
    totalPages: book ? String(book.totalPages) : '',
    currentPage: book ? String(book.currentPage) : '',
    coverUrl: book?.coverUrl ?? '',
  };
}

interface FieldProps {
  label: string;
  error?: string;
  children: ReactNode;
}

// Nhãn + ô nhập + lỗi ngay bên dưới
function Field({ label, error, children }: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

function Input({ invalid, ...props }: TextInputProps & { invalid: boolean }) {
  return (
    <TextInput
      placeholderTextColor={theme.colors.secondaryText}
      {...props}
      style={[styles.input, invalid && styles.inputError]}
    />
  );
}

export default function BookFormScreen({ route, navigation }: Props) {
  const bookId = route.params?.bookId;
  const scanned = route.params?.scanned;
  const { books, addBook, updateBook } = useBooks();
  const { showToast } = useToast();
  const editingBook = books.find((item) => item.id === bookId);

  const [initialValues] = useState(() => toFormValues(editingBook));
  const [values, setValues] = useState(initialValues);
  const [submitted, setSubmitted] = useState(false); // chỉ hiện lỗi sau khi bấm Lưu
  const [saved, setSaved] = useState(false);
  const [pendingAction, setPendingAction] = useState<NavigationAction | null>(null);
  const [coverFailed, setCoverFailed] = useState(false);

  const errors = validateBookForm(values);
  const shown = submitted ? errors : {};
  const dirty = JSON.stringify(values) !== JSON.stringify(initialValues);

  const setField = (field: keyof BookFormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (field === 'coverUrl') setCoverFailed(false);
  };

  useEffect(() => {
    navigation.setOptions({ title: bookId ? 'Sửa sách' : 'Thêm sách' });
  }, [navigation, bookId]);

  // Nhận dữ liệu tự điền từ màn hình quét ISBN
  useEffect(() => {
    if (!scanned) return;
    setValues((current) => ({
      ...current,
      title: scanned.title || current.title,
      author: scanned.author || current.author,
      coverUrl: scanned.coverUrl || current.coverUrl,
      totalPages: scanned.totalPages ? String(scanned.totalPages) : current.totalPages,
    }));
    setCoverFailed(false);
  }, [scanned]);

  // Hỏi lại khi rời form mà chưa lưu (nút Hủy, nút back, vuốt quay lại)
  usePreventRemove(dirty && !saved, ({ data }) => setPendingAction(data.action));

  // Quay lại sau khi đã tắt chế độ chặn ở trên
  useEffect(() => {
    if (saved) navigation.goBack();
  }, [saved, navigation]);

  const save = () => {
    setSubmitted(true);
    if (Object.keys(errors).length > 0) {
      showToast('Vui lòng kiểm tra lại các ô báo lỗi', 'error');
      return;
    }
    if (bookId && !editingBook) {
      showToast('Không tìm thấy sách cần sửa', 'error');
      return;
    }

    const totalPages = Number(values.totalPages.trim());
    const currentPage = Number(values.currentPage.trim() || '0');
    const fields = {
      title: values.title.trim(),
      author: values.author.trim(),
      category: values.category,
      coverUrl: values.coverUrl.trim(),
      totalPages,
      currentPage,
      status:
        currentPage === 0
          ? ('unread' as const)
          : currentPage === totalPages
            ? ('completed' as const)
            : ('reading' as const),
    };

    if (editingBook) {
      // Giữ nguyên id, thông tin mượn và lịch sử mượn
      updateBook({ ...editingBook, ...fields });
      showToast('Đã lưu thay đổi');
    } else {
      addBook({
        ...fields,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        loanHistory: [],
        createdAt: new Date().toISOString(),
      });
      showToast('Đã thêm sách mới');
    }
    setSaved(true);
  };

  const categories =
    values.category && !CATEGORIES.includes(values.category)
      ? [...CATEGORIES, values.category]
      : CATEGORIES;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('ScanIsbnScreen')}
          style={styles.scanButton}
        >
          <Text style={styles.scanText}>Quét mã ISBN</Text>
        </Pressable>

        <Field label="Tên sách *" error={shown.title}>
          <Input
            invalid={!!shown.title}
            value={values.title}
            onChangeText={(text) => setField('title', text)}
            placeholder="Ví dụ: Dế Mèn phiêu lưu ký"
          />
        </Field>

        <Field label="Tác giả *" error={shown.author}>
          <Input
            invalid={!!shown.author}
            value={values.author}
            onChangeText={(text) => setField('author', text)}
            placeholder="Ví dụ: Tô Hoài"
          />
        </Field>

        <Field label="Thể loại *" error={shown.category}>
          <View style={styles.chips}>
            {categories.map((category) => {
              const selected = values.category === category;
              return (
                <Pressable
                  key={category}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => setField('category', category)}
                  style={[styles.chip, selected && styles.chipSelected]}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                    {category}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Field>

        <Field label="Tổng số trang *" error={shown.totalPages}>
          <Input
            invalid={!!shown.totalPages}
            keyboardType="number-pad"
            value={values.totalPages}
            onChangeText={(text) => setField('totalPages', text)}
            placeholder="Ví dụ: 200"
          />
        </Field>

        <Field label="Số trang đã đọc" error={shown.currentPage}>
          <Input
            invalid={!!shown.currentPage}
            keyboardType="number-pad"
            value={values.currentPage}
            onChangeText={(text) => setField('currentPage', text)}
            placeholder="0"
          />
        </Field>

        <Field label="Link ảnh bìa" error={shown.coverUrl}>
          <Input
            invalid={!!shown.coverUrl}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            value={values.coverUrl}
            onChangeText={(text) => setField('coverUrl', text)}
            placeholder="https://..."
          />
        </Field>
        {!!values.coverUrl.trim() &&
          (coverFailed ? (
            <Text style={styles.error}>Không tải được ảnh từ link này.</Text>
          ) : (
            <Image
              source={{ uri: values.coverUrl.trim() }}
              style={styles.preview}
              resizeMode="cover"
              onError={() => setCoverFailed(true)}
            />
          ))}

        <Pressable accessibilityRole="button" onPress={save} style={styles.saveButton}>
          <Text style={styles.saveText}>Lưu</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
          style={styles.cancelButton}
        >
          <Text style={styles.cancelText}>Hủy</Text>
        </Pressable>
      </ScrollView>

      <ConfirmModal
        visible={pendingAction !== null}
        title="Bỏ thay đổi?"
        message="Những thông tin chưa lưu sẽ bị mất."
        confirmLabel="Bỏ thay đổi"
        cancelLabel="Ở lại"
        onConfirm={() => {
          const action = pendingAction;
          setPendingAction(null);
          if (action) navigation.dispatch(action);
        }}
        onCancel={() => setPendingAction(null)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.medium, paddingBottom: theme.spacing.xlarge },
  field: { marginTop: theme.spacing.medium },
  label: { marginBottom: theme.spacing.xsmall, color: theme.colors.text, fontWeight: '600' },
  input: {
    height: 48,
    paddingHorizontal: theme.spacing.medium,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.small,
    backgroundColor: theme.colors.card,
    color: theme.colors.text,
    fontSize: theme.fontSize.body,
  },
  inputError: { borderColor: theme.colors.danger },
  error: { marginTop: theme.spacing.xsmall, color: theme.colors.danger },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.small },
  chip: {
    paddingHorizontal: theme.spacing.medium,
    paddingVertical: theme.spacing.small,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.round,
    backgroundColor: theme.colors.card,
  },
  chipSelected: { borderColor: theme.colors.primary, backgroundColor: theme.colors.primary },
  chipText: { color: theme.colors.text },
  chipTextSelected: { color: theme.colors.card, fontWeight: '600' },
  preview: {
    alignSelf: 'center',
    width: 100,
    height: 140,
    marginTop: theme.spacing.small,
    borderRadius: theme.borderRadius.small,
  },
  scanButton: {
    alignItems: 'center',
    padding: theme.spacing.medium,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    borderRadius: theme.borderRadius.medium,
  },
  scanText: { color: theme.colors.primary, fontWeight: '700' },
  saveButton: {
    alignItems: 'center',
    marginTop: theme.spacing.large,
    padding: theme.spacing.medium,
    borderRadius: theme.borderRadius.medium,
    backgroundColor: theme.colors.primary,
  },
  saveText: { color: theme.colors.card, fontSize: theme.fontSize.body, fontWeight: '700' },
  cancelButton: { alignItems: 'center', padding: theme.spacing.medium },
  cancelText: { color: theme.colors.secondaryText, fontWeight: '600' },
});
