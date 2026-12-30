import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Book } from '../types/book';

const BOOKS_STORAGE_KEY = '@tusach/books';

export async function loadBooks(): Promise<Book[] | null> {
  const storedBooks = await AsyncStorage.getItem(BOOKS_STORAGE_KEY);

  if (storedBooks === null) {
    return null;
  }

  const parsedBooks: unknown = JSON.parse(storedBooks);
  if (!Array.isArray(parsedBooks)) {
    throw new Error('Dữ liệu sách đã lưu không hợp lệ.');
  }

  return parsedBooks as Book[];
}

export async function saveBooks(books: Book[]): Promise<void> {
  await AsyncStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(books));
}
