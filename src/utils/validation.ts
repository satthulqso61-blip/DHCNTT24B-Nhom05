export interface BookFormValues {
  title: string;
  author: string;
  category: string;
  totalPages: string;
  currentPage: string;
  coverUrl: string;
}

export type BookFormErrors = Partial<Record<keyof BookFormValues, string>>;

const WHOLE_NUMBER = /^\d+$/;

// Kiểm tra số trang đã đọc; trả về câu báo lỗi, hoặc undefined nếu hợp lệ
export function validateCurrentPage(value: string, totalPages: number): string | undefined {
  const text = value.trim();
  if (!WHOLE_NUMBER.test(text)) return 'Số trang đã đọc phải là số nguyên từ 0 trở lên';
  if (Number(text) > totalPages) return `Không được lớn hơn tổng số trang (${totalPages})`;
  return undefined;
}

// Trả về object chứa lỗi của từng ô; object rỗng nghĩa là form hợp lệ
export function validateBookForm(values: BookFormValues): BookFormErrors {
  const errors: BookFormErrors = {};
  const total = values.totalPages.trim();
  const current = values.currentPage.trim();
  const cover = values.coverUrl.trim();

  if (!values.title.trim()) errors.title = 'Vui lòng nhập tên sách';
  if (!values.author.trim()) errors.author = 'Vui lòng nhập tên tác giả';
  if (!values.category) errors.category = 'Vui lòng chọn thể loại';

  if (!WHOLE_NUMBER.test(total) || Number(total) <= 0) {
    errors.totalPages = 'Tổng số trang phải là số nguyên lớn hơn 0';
  }

  // Để trống số trang đã đọc được hiểu là 0
  if (current) {
    const limit = errors.totalPages ? Number.MAX_SAFE_INTEGER : Number(total);
    const message = validateCurrentPage(current, limit);
    if (message) errors.currentPage = message;
  }

  if (cover && !/^https?:\/\/\S+$/i.test(cover)) {
    errors.coverUrl = 'Link ảnh phải bắt đầu bằng http:// hoặc https://';
  }

  return errors;
}
