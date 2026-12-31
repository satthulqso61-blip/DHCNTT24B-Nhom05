export interface LoanRecord {
  id: string;
  borrowerName: string;
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
}

export type BookStatus = 'unread' | 'reading' | 'completed';

export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  coverUrl: string;
  totalPages: number;
  currentPage: number;
  status: BookStatus;
  currentLoan?: LoanRecord;
  loanHistory: LoanRecord[];
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
}

// Dữ liệu ScanIsbnScreen (TV4) trả về để tự điền vào form
export interface ScannedBook {
  title?: string;
  author?: string;
  coverUrl?: string;
  totalPages?: number;
}
