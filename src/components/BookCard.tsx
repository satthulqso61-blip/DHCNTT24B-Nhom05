import React, { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
} from 'react-native';
import type { Book } from '../types/book';
import { theme } from '../theme/theme';

interface BookCardProps {
  book: Book;
  onPress: (event: GestureResponderEvent) => void;
}

export default function BookCard({ book, onPress }: BookCardProps) {
  const [coverFailed, setCoverFailed] = useState(false);
  useEffect(() => {
    setCoverFailed(false);
  }, [book.coverUrl]);

  const isLoanOverdue =
    !!book.currentLoan &&
    Date.parse(book.currentLoan.dueDate) < Date.now();
  const statusLabel = book.currentLoan
    ? isLoanOverdue
      ? 'Quá hạn'
      : 'Đang cho mượn'
    : book.status === 'reading'
      ? 'Đang đọc'
      : book.status === 'completed'
        ? 'Đã xong'
        : 'Chưa đọc';
  const progress = book.totalPages > 0
    ? Math.min(100, Math.max(0, (book.currentPage / book.totalPages) * 100))
    : 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${book.title}, ${statusLabel}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {book.coverUrl && !coverFailed ? (
        <Image
          source={{ uri: book.coverUrl }}
          style={styles.cover}
          resizeMode="cover"
          onError={() => setCoverFailed(true)}
        />
      ) : (
        <View style={styles.coverFallback}>
          <Text style={styles.fallbackMark}>BOOK</Text>
        </View>
      )}

      <View style={styles.details}>
        <View style={styles.titleRow}>
          <Text numberOfLines={2} style={styles.title}>
            {book.title}
          </Text>
          <View
            style={[
              styles.statusBadge,
              book.currentLoan
                ? styles.loanBadge
                : book.status === 'completed'
                  ? styles.completedBadge
                  : book.status === 'reading'
                    ? styles.readingBadge
                    : styles.unreadBadge,
              isLoanOverdue && styles.overdueBadge,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                isLoanOverdue && styles.overdueText,
              ]}
            >
              {statusLabel}
            </Text>
          </View>
        </View>
        <Text numberOfLines={1} style={styles.author}>
          {book.author}
        </Text>
        <Text numberOfLines={1} style={styles.category}>
          {book.category}
        </Text>

        <View style={styles.progressLabels}>
          <Text style={styles.progressText}>Tiến độ đọc</Text>
          <Text style={styles.progressText}>
            {book.currentPage} / {book.totalPages} trang
          </Text>
        </View>
        <View
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: progress }}
          style={styles.progressTrack}
        >
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    padding: theme.spacing.medium,
    marginHorizontal: theme.spacing.medium,
    marginBottom: theme.spacing.medium,
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.medium,
    borderWidth: 1,
    borderColor: theme.colors.border,
    minHeight: 150,
  },
  pressed: {
    opacity: 0.82,
  },
  cover: {
    width: 88,
    minHeight: 118,
    borderRadius: theme.borderRadius.small,
    backgroundColor: theme.colors.border,
  },
  coverFallback: {
    width: 88,
    minHeight: 118,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.borderRadius.small,
    backgroundColor: '#E8EFEA',
  },
  fallbackMark: {
    color: theme.colors.primary,
    fontSize: theme.fontSize.small,
    fontWeight: '700',
    letterSpacing: 1,
  },
  details: {
    flex: 1,
    justifyContent: 'center',
    marginLeft: theme.spacing.medium,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  title: {
    flex: 1,
    marginRight: theme.spacing.small,
    color: theme.colors.text,
    fontSize: theme.fontSize.subtitle,
    fontWeight: '700',
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.small,
    paddingVertical: theme.spacing.xsmall,
    borderRadius: theme.borderRadius.round,
  },
  readingBadge: {
    backgroundColor: '#E7F1EC',
  },
  completedBadge: {
    backgroundColor: '#E6F4EA',
  },
  loanBadge: {
    backgroundColor: '#FFF0D9',
  },
  unreadBadge: {
    backgroundColor: '#EDF0EF',
  },
  overdueBadge: {
    backgroundColor: '#FCE8E6',
  },
  statusText: {
    color: theme.colors.primary,
    fontSize: theme.fontSize.small,
    fontWeight: '600',
  },
  overdueText: {
    color: theme.colors.danger,
  },
  author: {
    marginTop: theme.spacing.xsmall,
    color: theme.colors.secondaryText,
    fontSize: theme.fontSize.body,
  },
  category: {
    marginTop: theme.spacing.xsmall,
    color: theme.colors.secondaryText,
    fontSize: theme.fontSize.small,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: theme.spacing.medium,
  },
  progressText: {
    color: theme.colors.secondaryText,
    fontSize: theme.fontSize.small,
  },
  progressTrack: {
    height: 6,
    marginTop: theme.spacing.small,
    overflow: 'hidden',
    borderRadius: theme.borderRadius.round,
    backgroundColor: theme.colors.border,
  },
  progressFill: {
    height: '100%',
    borderRadius: theme.borderRadius.round,
    backgroundColor: theme.colors.primary,
  },
});
