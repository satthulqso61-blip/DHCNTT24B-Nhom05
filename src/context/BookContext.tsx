import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { PropsWithChildren } from 'react';
import type { Book, LoanRecord } from '../types/book';
import { loadBooks, saveBooks } from '../services/storage';

interface BookContextValue {
  books: Book[];
  loading: boolean;
  error: string | null;
  retryLoadBooks: () => Promise<void>;
  addBook: (book: Book) => void;
  updateBook: (book: Book) => void;
  deleteBook: (bookId: string) => void;
  updateProgress: (bookId: string, currentPage: number) => void;
  borrowBook: (bookId: string, borrowerName: string, dueDate: string) => string | null;
  returnBook: (bookId: string) => string | null;
}

const BookContext = createContext<BookContextValue | undefined>(undefined);

const sampleBooks: Book[] = [
  {
    id: 'sample-1',
    title: 'The Little Prince',
    author: 'Antoine de Saint-Exupéry',
    category: 'Fiction',
    coverUrl: '',
    totalPages: 96,
    currentPage: 0,
    status: 'unread',
    loanHistory: [],
    createdAt: '2025-01-01T00:00:00.000Z',
  },
  {
    id: 'sample-2',
    title: 'Atomic Habits',
    author: 'James Clear',
    category: 'Personal Development',
    coverUrl: '',
    totalPages: 320,
    currentPage: 42,
    status: 'reading',
    loanHistory: [],
    createdAt: '2025-01-02T00:00:00.000Z',
  },
  {
    id: 'sample-3',
    title: 'Clean Code',
    author: 'Robert C. Martin',
    category: 'Technology',
    coverUrl: '',
    totalPages: 464,
    currentPage: 464,
    status: 'completed',
    loanHistory: [],
    createdAt: '2025-01-03T00:00:00.000Z',
  },
];

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function BookProvider({ children }: PropsWithChildren) {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);
  const writeQueue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let active = true;

    async function initializeBooks() {
      try {
        const storedBooks = await loadBooks();
        if (active) {
          setBooks(storedBooks ?? sampleBooks);
          setInitialized(true);
        }
      } catch (loadError) {
        if (active) {
          setBooks(sampleBooks);
          setError(
            loadError instanceof Error
              ? `Không thể tải dữ liệu sách: ${loadError.message}`
              : 'Không thể tải dữ liệu sách.',
          );
          setInitialized(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void initializeBooks();
    return () => {
      active = false;
    };
  }, []);

  const retryLoadBooks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const storedBooks = await loadBooks();
      setBooks(storedBooks ?? sampleBooks);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? `Không thể tải dữ liệu sách: ${loadError.message}`
          : 'Không thể tải dữ liệu sách.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialized) {
      return;
    }

    writeQueue.current = writeQueue.current
      .then(() => saveBooks(books))
      .catch((saveError: unknown) => {
        setError(
          saveError instanceof Error
            ? `Không thể lưu dữ liệu sách: ${saveError.message}`
            : 'Không thể lưu dữ liệu sách.',
        );
      });
  }, [books, initialized]);

  const addBook = useCallback((book: Book) => {
    setError(null);
    setBooks((currentBooks) => [book, ...currentBooks]);
  }, []);

  const updateBook = useCallback((updatedBook: Book) => {
    setError(null);
    setBooks((currentBooks) =>
      currentBooks.map((book) => (book.id === updatedBook.id ? updatedBook : book)),
    );
  }, []);

  const deleteBook = useCallback((bookId: string) => {
    setError(null);
    setBooks((currentBooks) => currentBooks.filter((book) => book.id !== bookId));
  }, []);

  const updateProgress = useCallback((bookId: string, currentPage: number) => {
    setBooks((currentBooks) => {
      const book = currentBooks.find((item) => item.id === bookId);
      if (!book) {
        setError('Không tìm thấy sách.');
        return currentBooks;
      }
      if (!Number.isInteger(currentPage) || currentPage < 0 || currentPage > book.totalPages) {
        setError('Số trang hiện tại không hợp lệ.');
        return currentBooks;
      }

      setError(null);
      const status = currentPage === 0
        ? 'unread'
        : currentPage === book.totalPages
          ? 'completed'
          : 'reading';

      return currentBooks.map((item) =>
        item.id === bookId ? { ...item, currentPage, status } : item,
      );
    });
  }, []);

  const borrowBook = useCallback(
    (bookId: string, borrowerName: string, dueDate: string): string | null => {
      const book = books.find((item) => item.id === bookId);
      if (!book) {
        const message = 'Không tìm thấy sách.';
        setError(message);
        return message;
      }
      if (book.currentLoan) {
        const message = 'Sách này đang được mượn, không thể cho mượn tiếp!';
        setError(message);
        return message;
      }
      if (!borrowerName.trim() || Number.isNaN(Date.parse(dueDate))) {
        const message = 'Vui lòng nhập tên người mượn và ngày hẹn trả hợp lệ.';
        setError(message);
        return message;
      }

      const loan: LoanRecord = {
        id: createId(),
        borrowerName: borrowerName.trim(),
        borrowDate: new Date().toISOString(),
        dueDate,
      };
      setError(null);
      setBooks((currentBooks) =>
        currentBooks.map((item) =>
          item.id === bookId ? { ...item, currentLoan: loan } : item,
        ),
      );
      return null;
    },
    [books],
  );

  const returnBook = useCallback(
    (bookId: string): string | null => {
      const book = books.find((item) => item.id === bookId);
      if (!book) {
        const message = 'Không tìm thấy sách.';
        setError(message);
        return message;
      }
      if (!book.currentLoan) {
        const message = 'Sách này hiện không được mượn.';
        setError(message);
        return message;
      }

      const returnedLoan: LoanRecord = {
        ...book.currentLoan,
        returnDate: new Date().toISOString(),
      };
      setError(null);
      setBooks((currentBooks) =>
        currentBooks.map((item) =>
          item.id === bookId
            ? {
                ...item,
                currentLoan: undefined,
                loanHistory: [...item.loanHistory, returnedLoan],
              }
            : item,
        ),
      );
      return null;
    },
    [books],
  );

  const value = useMemo(
    () => ({
      books,
      loading,
      error,
      retryLoadBooks,
      addBook,
      updateBook,
      deleteBook,
      updateProgress,
      borrowBook,
      returnBook,
    }),
    [
      books,
      loading,
      error,
      retryLoadBooks,
      addBook,
      updateBook,
      deleteBook,
      updateProgress,
      borrowBook,
      returnBook,
    ],
  );

  return <BookContext.Provider value={value}>{children}</BookContext.Provider>;
}

export function useBooks(): BookContextValue {
  const context = useContext(BookContext);
  if (!context) {
    throw new Error('useBooks must be used within a BookProvider.');
  }
  return context;
}
