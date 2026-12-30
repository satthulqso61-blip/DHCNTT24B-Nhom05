import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import BookCard from '../components/BookCard';
import { useBooks } from '../context/BookContext';
import type { Book } from '../types/book';
import type { MainTabParamList, RootStackParamList } from '../navigation/AppNavigator';
import { theme } from '../theme/theme';

type LibraryNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'LibraryScreen'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type StatusFilter = 'all' | 'reading' | 'completed' | 'loaned';
type SortOption = 'newest' | 'title' | 'progress';

const filters: { label: string; value: StatusFilter }[] = [
  { label: 'Tất cả', value: 'all' },
  { label: 'Đang đọc', value: 'reading' },
  { label: 'Đã xong', value: 'completed' },
  { label: 'Đang cho mượn', value: 'loaned' },
];

const sortOptions: { label: string; value: SortOption }[] = [
  { label: 'Mới nhất', value: 'newest' },
  { label: 'Tên A-Z', value: 'title' },
  { label: 'Tiến độ %', value: 'progress' },
];

export default function LibraryScreen() {
  const navigation = useNavigation<LibraryNavigationProp>();
  const { books, loading, error, retryLoadBooks } = useBooks();
  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('all');
  const [sortOption, setSortOption] = React.useState<SortOption>('newest');

  const visibleBooks = React.useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    const filteredBooks = books.filter((book) => {
      const matchesSearch =
        !normalizedSearch ||
        book.title.toLocaleLowerCase().includes(normalizedSearch) ||
        book.author.toLocaleLowerCase().includes(normalizedSearch);
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'loaned'
          ? Boolean(book.currentLoan)
          : !book.currentLoan && book.status === statusFilter);
      return matchesSearch && matchesStatus;
    });

    return filteredBooks.sort((first, second) => {
      if (sortOption === 'title') {
        return first.title.localeCompare(second.title, 'vi');
      }
      if (sortOption === 'progress') {
        const firstProgress = first.totalPages > 0 ? first.currentPage / first.totalPages : 0;
        const secondProgress = second.totalPages > 0 ? second.currentPage / second.totalPages : 0;
        return secondProgress - firstProgress;
      }
      return Date.parse(second.createdAt) - Date.parse(first.createdAt);
    });
  }, [books, search, sortOption, statusFilter]);

  const openBook = (book: Book) => {
    navigation.navigate('BookDetailScreen', { bookId: book.id });
  };

  if (loading) {
    return (
      <View style={styles.stateContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.stateMessage}>Đang tải tủ sách...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.stateContainer}>
        <Text style={styles.errorTitle}>Không thể tải tủ sách</Text>
        <Text style={styles.stateMessage}>{error}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => void retryLoadBooks()}
          style={styles.retryButton}
        >
          <Text style={styles.retryButtonText}>Thử lại</Text>
        </Pressable>
      </View>
    );
  }

  const isEmpty = visibleBooks.length === 0;
  const emptyMessage = books.length === 0
    ? 'Tủ sách đang trống. Hãy thêm cuốn sách đầu tiên.'
    : 'Không tìm thấy sách phù hợp.';

  return (
    <View style={styles.container}>
      <FlatList
        data={visibleBooks}
        keyExtractor={(book) => book.id}
        renderItem={({ item }) => (
          <BookCard book={item} onPress={() => openBook(item)} />
        )}
        contentContainerStyle={[
          styles.listContent,
          isEmpty && styles.emptyListContent,
        ]}
        ListHeaderComponent={
          <View style={styles.controls}>
            <Text style={styles.heading}>Tủ sách</Text>
            <TextInput
              accessibilityLabel="Tìm sách theo tên hoặc tác giả"
              placeholder="Tìm tên sách hoặc tác giả"
              placeholderTextColor={theme.colors.secondaryText}
              value={search}
              onChangeText={setSearch}
              style={styles.searchInput}
              returnKeyType="search"
            />

            <Text style={styles.sectionLabel}>Lọc trạng thái</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.statusFilterScroll}
              contentContainerStyle={styles.optionRow}
            >
              {filters.map((filter) => {
                const selected = statusFilter === filter.value;
                return (
                  <Pressable
                    key={filter.value}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setStatusFilter(filter.value)}
                    style={[styles.option, selected && styles.selectedOption]}
                  >
                    <Text style={[styles.optionText, selected && styles.selectedOptionText]}>
                      {filter.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Text style={styles.sectionLabel}>Sắp xếp</Text>
            <View style={styles.optionRow}>
              {sortOptions.map((option) => {
                const selected = sortOption === option.value;
                return (
                  <Pressable
                    key={option.value}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setSortOption(option.value)}
                    style={[styles.option, selected && styles.selectedOption]}
                  >
                    <Text style={[styles.optionText, selected && styles.selectedOptionText]}>
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Chưa có kết quả</Text>
            <Text style={styles.stateMessage}>{emptyMessage}</Text>
          </View>
        }
      />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Thêm sách"
        onPress={() => navigation.navigate('BookFormScreen', undefined)}
        style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
      >
        <Text style={styles.addButtonText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  listContent: {
    paddingTop: theme.spacing.medium,
    paddingBottom: 104,
  },
  controls: {
    marginBottom: theme.spacing.medium,
    paddingHorizontal: theme.spacing.medium,
  },
  heading: {
    marginBottom: theme.spacing.medium,
    color: theme.colors.text,
    fontSize: theme.fontSize.heading,
    fontWeight: '700',
  },
  searchInput: {
    height: 48,
    paddingHorizontal: theme.spacing.medium,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.medium,
    backgroundColor: theme.colors.card,
    color: theme.colors.text,
    fontSize: theme.fontSize.body,
  },
  sectionLabel: {
    marginTop: theme.spacing.medium,
    marginBottom: theme.spacing.small,
    color: theme.colors.text,
    fontSize: theme.fontSize.body,
    fontWeight: '600',
  },
  statusFilterScroll: {
    width: '100%',
  },
  optionRow: {
    flexDirection: 'row',
    gap: theme.spacing.small,
  },
  option: {
    paddingHorizontal: theme.spacing.medium,
    paddingVertical: theme.spacing.small,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.round,
    backgroundColor: theme.colors.card,
  },
  selectedOption: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary,
  },
  optionText: {
    color: theme.colors.text,
    fontSize: theme.fontSize.small,
  },
  selectedOptionText: {
    color: theme.colors.card,
    fontWeight: '600',
  },
  emptyListContent: {
    flexGrow: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.large,
    paddingVertical: theme.spacing.xlarge,
  },
  emptyTitle: {
    marginBottom: theme.spacing.small,
    color: theme.colors.text,
    fontSize: theme.fontSize.subtitle,
    fontWeight: '700',
  },
  stateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.large,
    backgroundColor: theme.colors.background,
  },
  stateMessage: {
    marginTop: theme.spacing.small,
    color: theme.colors.secondaryText,
    fontSize: theme.fontSize.body,
    textAlign: 'center',
  },
  errorTitle: {
    color: theme.colors.danger,
    fontSize: theme.fontSize.subtitle,
    fontWeight: '700',
  },
  retryButton: {
    marginTop: theme.spacing.large,
    paddingHorizontal: theme.spacing.large,
    paddingVertical: theme.spacing.small,
    borderRadius: theme.borderRadius.round,
    backgroundColor: theme.colors.primary,
  },
  retryButtonText: {
    color: theme.colors.card,
    fontSize: theme.fontSize.body,
    fontWeight: '600',
  },
  addButton: {
    position: 'absolute',
    right: theme.spacing.large,
    bottom: theme.spacing.large,
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.borderRadius.round,
    backgroundColor: theme.colors.primary,
    elevation: 5,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  addButtonPressed: {
    opacity: 0.8,
  },
  addButtonText: {
    marginTop: -4,
    color: theme.colors.card,
    fontSize: 36,
    fontWeight: '300',
  },
});
