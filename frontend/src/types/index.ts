export type ExamStatus = 'ACTIVE' | 'UPCOMING' | 'EXPIRED' | 'CLOSED';

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  _count?: { exams: number };
}

export interface Exam {
  id: string;
  title: string;
  slug: string;
  department: string;
  categoryId: string;
  category: Category;
  vacancies: number;
  salary: string;
  qualification: string;
  ageMin: number;
  ageMax: number;
  gender: string;
  states: string[];
  applicationStart: string;
  applicationEnd: string;
  examDate?: string;
  officialWebsite: string;
  pdfUrl?: string;
  status: ExamStatus;
  description?: string;
  createdAt: string;
  results?: Result[];
  admitCards?: AdmitCard[];
}

export interface Result {
  id: string;
  examId: string;
  title: string;
  pdfUrl: string;
  publishedAt: string;
  exam?: Pick<Exam, 'title' | 'slug' | 'department'>;
}

export interface AdmitCard {
  id: string;
  examId: string;
  title: string;
  pdfUrl: string;
  publishedAt: string;
  exam?: Pick<Exam, 'title' | 'slug' | 'department'>;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface APIResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface EligibilityResult {
  count: number;
  exams: Array<{
    id: string;
    title: string;
    slug: string;
    department: string;
    salary: string;
    vacancies: number;
    applicationEnd: string;
    category: string;
  }>;
}

export interface AdminStats {
  users: number;
  exams: number;
  results: number;
  admitCards: number;
}
