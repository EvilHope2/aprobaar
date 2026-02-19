export type UserRole = "student" | "teacher" | "admin";

export type CourseStatus = "draft" | "published" | "hidden";
export type CourseLevel = "Inicial" | "Intermedio" | "Avanzado";
export type LessonType = "video" | "pdf" | "text";
export type CourseContentType = "video" | "pdf" | "mixed";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  bio?: string;
  verifiedTeacher: boolean;
  createdAt: string;
}

export interface TeacherProfile {
  id: string;
  userId: string;
  headline: string;
  totalSalesDemo: number;
  estimatedRevenueDemo: number;
}

export interface Course {
  id: string;
  teacherId: string;
  title: string;
  subtitle: string;
  description: string;
  status: CourseStatus;
  price: number;
  discountPercent: number;
  category: string;
  level: CourseLevel;
  rating: number;
  durationMinutes: number;
  type: CourseContentType;
  thumbnailUrl?: string;
  previewUrl: string;
  learningPoints: string[];
  couponCode?: string;
  couponDiscountPercent?: number;
  featured: boolean;
  trending: boolean;
  createdAt: string;
}

export interface Module {
  id: string;
  courseId: string;
  title: string;
  order: number;
}

export interface Lesson {
  id: string;
  courseId: string;
  moduleId: string;
  title: string;
  type: LessonType;
  contentUrl?: string;
  textContent?: string;
  durationMinutes: number;
  materialUrl?: string;
  order: number;
  isPreview: boolean;
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  purchasedAt: string;
  pricePaid: number;
  paymentProvider: "demo" | "pending_real_provider";
}

export interface LessonProgress {
  id: string;
  enrollmentId: string;
  lessonId: string;
  completedAt: string;
}

export interface Review {
  id: string;
  courseId: string;
  userId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  badgeText: string;
  enabled: boolean;
  order: number;
}

export interface Report {
  id: string;
  courseId: string;
  userId: string;
  reason: string;
  createdAt: string;
}


