import React, { useEffect, useState } from 'react';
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
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import ConfirmModal from '../components/ConfirmModal';
import ProgressBar from '../components/ProgressBar';
import { useToast } from '../components/Toast';
import { useBooks } from '../context/BookContext';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { theme } from '../theme/theme';
import { validateCurrentPage } from '../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'BookDetailScreen'>;

const STATUS_LABELS = { unread: 'Chưa đọc', reading: 'Đang đọc', completed: 'Đã xong' };

const formatDate = (value: string) => new Date(value).toLocaleDateString('vi-VN');

export default function BookDetailScreen({ route, navigation }: Props) {
  const { bookId } = route.params;
  const { books, updateProgress, deleteBook } = useBooks();
  const { showToast } = useToast();
  // Luôn lấy sách mới nhất từ Context theo bookId
  const book = books.find((item) => item.id === bookId);

  const [pageInput, setPageInput] = useState('');
  const [pageError, setPageError] = useState<string | undefined>(undefined);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: 'Chi tiết sách' });
  }, [navigation]);

  useEffect(() => {
    setCoverFailed(false);
  }, [book?.coverUrl]);

  if (!book) {
    return (
      <View style={styles.missing}>
        <Text style={styles.info}>Không tìm thấy sách.</Text>
      </View>
    );
  }

  const saveProgress = (page: number) => {
    updateProgress(book.id, page);
    setPageInput('');
    setPageError(undefined);
    showToast(page === book.totalPages ? 'Chúc mừng, bạn đã đọc xong!' : 'Đã cập nhật tiến độ');
  };

  const submitPage = () => {
    const message = validateCurrentPage(pageInput, book.totalPages);
    if (message) {
      setPageError(message);
      return;
    }
    saveProgress(Number(pageInput.trim()));
  };

  const confirmDelete = () => {
    setConfirmingDelete(false);
    navigation.goBack();
    deleteBook(book.id);
    showToast(`Đã xóa "${book.title}"`);
  };

  const finished = book.currentPage >= book.totalPages;
  const history = [...book.loanHistory].reverse();

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {book.coverUrl && !coverFailed ? (
          <Image
            source={{ uri: book.coverUrl }}
            style={styles.cover}
            resizeMode="cover"
            onError={() => setCoverFailed(true)}
          />
        ) : (
          <View style={[styles.cover, styles.coverFallback]}>
            <Text style={styles.coverMark}>BOOK</Text>
          </View>
        )}

        <Text style={styles.title}>{book.title}</Text>
        <Text style={styles.author}>{book.author}</Text>
        <Text style={styles.info}>
          {book.category} · {STATUS_LABELS[book.status]}
        </Text>

        <View style={styles.card}>
          <Text style={styles.section}>Tiến độ đọc</Text>
          <ProgressBar currentPage={book.currentPage} totalPages={book.totalPages} />

          <View style={styles.row}>
            {[1, 10].map((step) => (
              <Pressable
                key={step}
                accessibilityRole="button"
                disabled={finished}
                onPress={() => saveProgress(Math.min(book.totalPages, book.currentPage + step))}
                style={[styles.chip, finished && styles.disabled]}
              >
                <Text style={styles.chipText}>+{step} trang</Text>
              </Pressable>
            ))}
            <Pressable
              accessibilityRole="button"
              disabled={finished}
              onPress={() => saveProgress(book.totalPages)}
              style={[styles.chip, finished && styles.disabled]}
            >
              <Text style={styles.chipText}>Đọc xong</Text>
            </Pressable>
          </View>

          <View style={styles.row}>
            <TextInput
              accessibilityLabel="Số trang đã đọc"
              keyboardType="number-pad"
              placeholder="Nhập số trang đã đọc"
              placeholderTextColor={theme.colors.secondaryText}
              value={pageInput}
              onChangeText={(text) => {
                setPageInput(text);
                setPageError(undefined);
              }}
              style={[styles.input, !!pageError && styles.inputError]}
            />
            <Pressable accessibilityRole="button" onPress={submitPage} style={styles.saveButton}>
              <Text style={styles.primaryText}>Cập nhật</Text>
            </Pressable>
          </View>
          {!!pageError && <Text style={styles.error}>{pageError}</Text>}
        </View>

        <View style={styles.card}>
          <Text style={styles.section}>Lịch sử mượn</Text>
          {book.currentLoan && (
            <Text style={styles.currentLoan}>
              Đang cho {book.currentLoan.borrowerName} mượn, hạn trả{' '}
              {formatDate(book.currentLoan.dueDate)}
            </Text>
          )}
          {history.map((loan) => (
            <Text key={loan.id} style={styles.info}>
              {loan.borrowerName}: {formatDate(loan.borrowDate)}
              {loan.returnDate ? ` đến ${formatDate(loan.returnDate)}` : ''}
            </Text>
          ))}
          {!book.currentLoan && history.length === 0 && (
            <Text style={styles.info}>Chưa cho ai mượn.</Text>
          )}
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('BookFormScreen', { bookId: book.id })}
          style={styles.primaryButton}
        >
          <Text style={styles.primaryText}>Sửa sách</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => setConfirmingDelete(true)}
          style={styles.deleteButton}
        >
          <Text style={styles.deleteText}>Xóa sách</Text>
        </Pressable>
      </ScrollView>

      <ConfirmModal
        visible={confirmingDelete}
        title="Xóa sách này?"
        message={
          book.currentLoan
            ? `"${book.title}" đang được ${book.currentLoan.borrowerName} mượn. Xóa sẽ mất cả thông tin mượn.`
            : `"${book.title}" sẽ bị xóa khỏi tủ sách và không thể khôi phục.`
        }
        confirmLabel="Xóa"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmingDelete(false)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.medium, paddingBottom: theme.spacing.xlarge },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  cover: {
    alignSelf: 'center',
    width: 140,
    height: 200,
    borderRadius: theme.borderRadius.medium,
    backgroundColor: theme.colors.border,
  },
  coverFallback: { alignItems: 'center', justifyContent: 'center' },
  coverMark: { color: theme.colors.primary, fontWeight: '700' },
  title: {
    marginTop: theme.spacing.medium,
    color: theme.colors.text,
    fontSize: theme.fontSize.title,
    fontWeight: '700',
    textAlign: 'center',
  },
  author: {
    marginTop: theme.spacing.xsmall,
    color: theme.colors.text,
    fontSize: theme.fontSize.body,
    textAlign: 'center',
  },
  info: {
    marginTop: theme.spacing.xsmall,
    color: theme.colors.secondaryText,
    fontSize: theme.fontSize.body,
    textAlign: 'center',
  },
  card: {
    marginTop: theme.spacing.medium,
    padding: theme.spacing.medium,
    borderRadius: theme.borderRadius.medium,
    backgroundColor: theme.colors.card,
  },
  section: {
    marginBottom: theme.spacing.small,
    color: theme.colors.text,
    fontSize: theme.fontSize.subtitle,
    fontWeight: '700',
  },
  currentLoan: {
    color: theme.colors.danger,
    fontSize: theme.fontSize.body,
    textAlign: 'center',
  },
  row: { flexDirection: 'row', gap: theme.spacing.small, marginTop: theme.spacing.medium },
  chip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: theme.spacing.small,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    borderRadius: theme.borderRadius.round,
  },
  chipText: { color: theme.colors.primary, fontWeight: '600' },
  disabled: { opacity: 0.4 },
  input: {
    flex: 1,
    height: 48,
    paddingHorizontal: theme.spacing.medium,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.small,
    color: theme.colors.text,
  },
  inputError: { borderColor: theme.colors.danger },
  saveButton: {
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.medium,
    borderRadius: theme.borderRadius.small,
    backgroundColor: theme.colors.primary,
  },
  error: { marginTop: theme.spacing.xsmall, color: theme.colors.danger },
  primaryButton: {
    alignItems: 'center',
    marginTop: theme.spacing.large,
    padding: theme.spacing.medium,
    borderRadius: theme.borderRadius.medium,
    backgroundColor: theme.colors.primary,
  },
  primaryText: { color: theme.colors.card, fontWeight: '700' },
  deleteButton: {
    alignItems: 'center',
    marginTop: theme.spacing.small,
    padding: theme.spacing.medium,
    borderWidth: 1,
    borderColor: theme.colors.danger,
    borderRadius: theme.borderRadius.medium,
  },
  deleteText: { color: theme.colors.danger, fontWeight: '700' },
});
