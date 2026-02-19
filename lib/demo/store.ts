"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";

import { DEMO_MODE } from "@/lib/config";
import {
  seedBanners,
  seedCourses,
  seedEnrollments,
  seedLessonProgress,
  seedLessons,
  seedModules,
  seedReports,
  seedReviews,
  seedTeacherProfiles,
  seedUsers,
} from "@/lib/demo/seed";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  Banner,
  Course,
  CourseStatus,
  Enrollment,
  Lesson,
  LessonProgress,
  Module,
  Report,
  Review,
  TeacherProfile,
  User,
  UserRole,
} from "@/lib/types";
import { withDiscount } from "@/lib/utils";

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

interface PurchaseResult {
  ok: boolean;
  message: string;
}

interface LessonInput {
  moduleId: string;
  title: string;
  type: "video" | "pdf" | "text";
  sortOrder: number;
  contentUrl?: string;
  filePath?: string;
  textContent?: string;
}

interface LearnixStore {
  initialized: boolean;
  currentUserId: string | null;
  users: User[];
  teacherProfiles: TeacherProfile[];
  courses: Course[];
  modules: Module[];
  lessons: Lesson[];
  enrollments: Enrollment[];
  lessonProgress: LessonProgress[];
  reviews: Review[];
  banners: Banner[];
  reports: Report[];
  initialize: (force?: boolean) => Promise<void>;
  getCurrentUser: () => User | null;
  login: (email: string, password: string) => Promise<{ ok: boolean; message: string }>;
  logout: () => Promise<void>;
  register: (payload: RegisterPayload) => Promise<{ ok: boolean; message: string }>;
  updateProfile: (userId: string, data: Pick<User, "name" | "bio">) => Promise<void>;
  setUserRole: (userId: string, role: UserRole) => Promise<void>;
  createCourse: (teacherId: string, input: Partial<Course>) => Promise<string>;
  updateCourse: (courseId: string, patch: Partial<Course>) => Promise<void>;
  updateCourseStatus: (courseId: string, status: CourseStatus) => Promise<void>;
  createModule: (courseId: string, title: string, order: number) => Promise<string>;
  createLesson: (courseId: string, input: LessonInput) => Promise<string>;
  updateLesson: (lessonId: string, input: Partial<LessonInput>) => Promise<void>;
  deleteLesson: (lessonId: string) => Promise<void>;
  purchaseCourse: (courseId: string, coupon?: string) => Promise<PurchaseResult>;
  toggleLessonProgress: (courseId: string, lessonId: string, completed: boolean) => Promise<void>;
  submitReview: (courseId: string, rating: number, comment: string) => Promise<PurchaseResult>;
  createBanner: (banner: Omit<Banner, "id">) => Promise<void>;
  updateBanner: (id: string, banner: Omit<Banner, "id">) => Promise<void>;
  deleteBanner: (id: string) => Promise<void>;
  toggleTeacherVerified: (userId: string, verified: boolean) => Promise<void>;
}

const uid = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 9)}`;

function setSessionCookies(user: User | null) {
  if (typeof document === "undefined") return;
  if (!user) {
    document.cookie = "learnix_user=; path=/; max-age=0";
    document.cookie = "learnix_role=; path=/; max-age=0";
    return;
  }
  document.cookie = `learnix_user=${user.id}; path=/; max-age=2592000`;
  document.cookie = `learnix_role=${user.role}; path=/; max-age=2592000`;
}

function mapUser(row: any): User {
  return {
    id: row.id,
    name: row.full_name,
    email: row.email ?? "",
    password: "",
    role: row.role,
    verifiedTeacher: row.role === "teacher",
    createdAt: row.created_at ?? new Date().toISOString(),
  };
}

function mapCourse(row: any): Course {
  return {
    id: row.id,
    teacherId: row.teacher_id,
    title: row.title,
    subtitle: row.subtitle ?? "",
    description: row.description,
    status: row.status,
    price: row.price_cents,
    discountPercent: row.discount_percent ?? 0,
    category: row.category,
    level: row.level,
    rating: Number(row.rating ?? 0),
    durationMinutes: row.duration_minutes ?? 0,
    type: row.type ?? "video",
    thumbnailUrl: row.thumbnail_path ?? undefined,
    previewUrl: row.preview_video_url ?? "",
    learningPoints: row.learning_points ?? [],
    couponCode: row.coupon_code ?? undefined,
    couponDiscountPercent: row.coupon_discount_percent ?? undefined,
    featured: Boolean(row.featured),
    trending: Boolean(row.trending),
    createdAt: row.created_at ?? new Date().toISOString(),
  };
}

const baseState = {
  initialized: false,
  currentUserId: null,
  users: [] as User[],
  teacherProfiles: [] as TeacherProfile[],
  courses: [] as Course[],
  modules: [] as Module[],
  lessons: [] as Lesson[],
  enrollments: [] as Enrollment[],
  lessonProgress: [] as LessonProgress[],
  reviews: [] as Review[],
  banners: [] as Banner[],
  reports: [] as Report[],
};

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

async function refreshSupabaseState(set: any) {
  const supabase = createSupabaseBrowserClient();
  const { data: { session } } = await supabase.auth.getSession();
  const currentUserId = session?.user?.id ?? null;

  const currentProfile = currentUserId
    ? await supabase.from("profiles").select("*").eq("id", currentUserId).maybeSingle()
    : { data: null };
  const role = (currentProfile.data?.role as UserRole | null) ?? null;

  const [usersRes, coursesRes, modulesRes, lessonsRes, reviewsRes, bannersRes, reportsRes] = await Promise.all([
    supabase.from("profiles").select("*"),
    role === "admin"
      ? supabase.from("courses").select("*")
      : role === "teacher" && currentUserId
        ? supabase.from("courses").select("*").or(`status.eq.published,teacher_id.eq.${currentUserId}`)
        : supabase.from("courses").select("*").eq("status", "published"),
    supabase.from("modules").select("*"),
    supabase.from("lessons").select("*"),
    supabase.from("reviews").select("*"),
    role === "admin"
      ? supabase.from("banners").select("*")
      : supabase.from("banners").select("*").eq("enabled", true),
    role === "admin" ? supabase.from("reports").select("*") : Promise.resolve({ data: [] as any[] }),
  ]);

  const enrollmentsRes = role === "admin"
    ? await supabase.from("enrollments").select("*")
    : currentUserId
      ? await supabase.from("enrollments").select("*").eq("student_id", currentUserId)
      : { data: [] as any[] };

  const lessonProgressRes = currentUserId
    ? await supabase.from("lesson_progress").select("*").eq("student_id", currentUserId)
    : { data: [] as any[] };

  const users = (usersRes.data ?? []).map(mapUser);
  const currentUser = currentUserId ? users.find((u) => u.id === currentUserId) ?? null : null;
  setSessionCookies(currentUser);

  const modules = (modulesRes.data ?? []).map((row: any) => ({
    id: row.id,
    courseId: row.course_id,
    title: row.title,
    order: row.sort_order,
  }));
  const moduleCourseMap = new Map(modules.map((m) => [m.id, m.courseId]));

  const enrollments = (enrollmentsRes.data ?? []).map((row: any) => ({
    id: row.id,
    userId: row.student_id,
    courseId: row.course_id,
    purchasedAt: row.purchased_at,
    pricePaid: row.price_paid,
    paymentProvider: row.payment_provider,
  }));
  const enrollmentByCourse = new Map(enrollments.map((e) => [e.courseId, e.id]));

  set({
    initialized: true,
    currentUserId,
    users,
    teacherProfiles: [],
    courses: (coursesRes.data ?? []).map(mapCourse),
    modules,
    lessons: (lessonsRes.data ?? []).map((row: any) => {
      const courseId = moduleCourseMap.get(row.module_id) ?? "";
      return {
        id: row.id,
        courseId,
        moduleId: row.module_id,
        title: row.title,
        type: row.type,
        contentUrl: row.content_url ?? undefined,
        textContent: row.text_content ?? undefined,
        durationMinutes: row.duration_minutes ?? 0,
        materialUrl: row.file_path ?? undefined,
        order: row.sort_order,
        isPreview: Boolean(row.is_preview),
      };
    }),
    enrollments,
    lessonProgress: (lessonProgressRes.data ?? []).map((row: any) => {
      const lesson = (lessonsRes.data ?? []).find((l: any) => l.id === row.lesson_id);
      const courseId = lesson ? moduleCourseMap.get(lesson.module_id) ?? "" : "";
      return {
        id: row.id,
        enrollmentId: enrollmentByCourse.get(courseId) ?? row.student_id,
        lessonId: row.lesson_id,
        completedAt: row.updated_at ?? new Date().toISOString(),
      };
    }),
    reviews: (reviewsRes.data ?? []).map((row: any) => ({
      id: row.id,
      courseId: row.course_id,
      userId: row.student_id,
      rating: row.rating,
      comment: row.comment,
      createdAt: row.created_at,
    })),
    banners: (bannersRes.data ?? []).map((row: any) => ({
      id: row.id,
      title: row.title,
      subtitle: row.subtitle,
      ctaText: row.cta_text,
      ctaLink: row.cta_link,
      badgeText: row.badge_text,
      enabled: Boolean(row.enabled),
      order: row.sort_order,
    })),
    reports: (reportsRes.data ?? []).map((row: any) => ({
      id: row.id,
      courseId: row.course_id,
      userId: row.reporter_id,
      reason: row.reason,
      createdAt: row.created_at,
    })),
  });
}

export const useLearnixStore = create<LearnixStore>()(
  persist(
    (set, get) => ({
      ...baseState,
      initialize: async (force = false) => {
        if (!force && get().initialized) return;
        if (DEMO_MODE) {
          set({
            initialized: true,
            users: seedUsers,
            teacherProfiles: seedTeacherProfiles,
            courses: seedCourses,
            modules: seedModules,
            lessons: seedLessons,
            enrollments: seedEnrollments,
            lessonProgress: seedLessonProgress,
            reviews: seedReviews,
            banners: seedBanners,
            reports: seedReports,
          });
          return;
        }
        await refreshSupabaseState(set);
      },
      getCurrentUser: () => get().users.find((u) => u.id === get().currentUserId) ?? null,
      login: async (email, password) => {
        if (DEMO_MODE) {
          const user = get().users.find((u) => u.email === email && u.password === password);
          if (!user) return { ok: false, message: "Email o password invalido" };
          set({ currentUserId: user.id });
          setSessionCookies(user);
          return { ok: true, message: "Sesion iniciada" };
        }
        const supabase = createSupabaseBrowserClient();
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return { ok: false, message: error.message };
        await get().initialize(true);
        return { ok: true, message: "Sesion iniciada" };
      },
      logout: async () => {
        if (!DEMO_MODE) {
          const supabase = createSupabaseBrowserClient();
          await supabase.auth.signOut();
        }
        set({ currentUserId: null });
        setSessionCookies(null);
      },
      register: async ({ email, name, password, role }) => {
        if (DEMO_MODE) {
          const exists = get().users.some((u) => u.email.toLowerCase() === email.toLowerCase());
          if (exists) return { ok: false, message: "Ese email ya existe" };
          const newUser: User = {
            id: uid("u"),
            name,
            email,
            password,
            role,
            verifiedTeacher: role === "teacher",
            createdAt: new Date().toISOString(),
          };
          set((state) => ({ users: [...state.users, newUser], currentUserId: newUser.id }));
          setSessionCookies(newUser);
          return { ok: true, message: "Cuenta creada" };
        }
        const supabase = createSupabaseBrowserClient();
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) return { ok: false, message: error.message };
        if (!data.user) return { ok: false, message: "No se pudo crear usuario" };
        const upsert = await supabase.from("profiles").upsert({
          id: data.user.id,
          full_name: name,
          role,
          email,
        });
        if (upsert.error) return { ok: false, message: upsert.error.message };
        await get().initialize(true);
        return { ok: true, message: "Cuenta creada" };
      },
      updateProfile: async (userId, data) => {
        if (DEMO_MODE) {
          set((state) => ({
            users: state.users.map((u) => (u.id === userId ? { ...u, name: data.name, bio: data.bio } : u)),
          }));
          return;
        }
        const supabase = createSupabaseBrowserClient();
        await supabase.from("profiles").update({ full_name: data.name }).eq("id", userId);
        await get().initialize(true);
      },
      setUserRole: async (userId, role) => {
        if (DEMO_MODE) {
          set((state) => ({ users: state.users.map((u) => (u.id === userId ? { ...u, role } : u)) }));
          return;
        }
        const supabase = createSupabaseBrowserClient();
        await supabase.from("profiles").update({ role }).eq("id", userId);
        await get().initialize(true);
      },
      createCourse: async (teacherId, input) => {
        if (DEMO_MODE) {
          const id = uid("c");
          const moduleId = uid("m");
          set((state) => ({
            courses: [{
              id,
              teacherId,
              title: input.title ?? "Nuevo curso",
              subtitle: input.subtitle ?? "Subtitulo",
              description: input.description ?? "Descripcion",
              status: input.status ?? "draft",
              price: input.price ?? 25000,
              discountPercent: input.discountPercent ?? 0,
              category: input.category ?? "General",
              level: input.level ?? "Inicial",
              rating: 0,
              durationMinutes: input.durationMinutes ?? 60,
              type: input.type ?? "video",
              thumbnailUrl: input.thumbnailUrl,
              previewUrl: input.previewUrl ?? "",
              learningPoints: input.learningPoints ?? [],
              couponCode: input.couponCode,
              couponDiscountPercent: input.couponDiscountPercent,
              featured: false,
              trending: false,
              createdAt: new Date().toISOString(),
            }, ...state.courses],
            modules: [{ id: moduleId, courseId: id, title: "Modulo inicial", order: 1 }, ...state.modules],
          }));
          return id;
        }
        const supabase = createSupabaseBrowserClient();
        const res = await supabase.from("courses").insert({
          teacher_id: teacherId,
          title: input.title ?? "Nuevo curso",
          subtitle: input.subtitle ?? "Subtitulo",
          description: input.description ?? "Descripcion",
          category: input.category ?? "General",
          level: input.level ?? "Inicial",
          price_cents: input.price ?? 25000,
          discount_percent: input.discountPercent ?? 0,
          status: input.status ?? "draft",
          thumbnail_path: input.thumbnailUrl ?? null,
          preview_video_url: input.previewUrl ?? null,
          duration_minutes: input.durationMinutes ?? 60,
          type: input.type ?? "video",
          learning_points: input.learningPoints ?? [],
          coupon_code: input.couponCode ?? null,
          coupon_discount_percent: input.couponDiscountPercent ?? null,
        }).select("id").single();
        if (res.error || !res.data) throw new Error(res.error?.message ?? "No se pudo crear curso");
        await get().createModule(res.data.id, "Modulo inicial", 1);
        await get().initialize(true);
        return res.data.id;
      },
      updateCourse: async (courseId, patch) => {
        if (DEMO_MODE) {
          set((state) => ({ courses: state.courses.map((c) => (c.id === courseId ? { ...c, ...patch } : c)) }));
          return;
        }
        const supabase = createSupabaseBrowserClient();
        await supabase.from("courses").update({
          title: patch.title,
          subtitle: patch.subtitle,
          description: patch.description,
          category: patch.category,
          level: patch.level,
          price_cents: patch.price,
          discount_percent: patch.discountPercent,
          status: patch.status,
          thumbnail_path: patch.thumbnailUrl,
          preview_video_url: patch.previewUrl,
          duration_minutes: patch.durationMinutes,
          type: patch.type,
          coupon_code: patch.couponCode,
          coupon_discount_percent: patch.couponDiscountPercent,
        }).eq("id", courseId);
        await get().initialize(true);
      },
      updateCourseStatus: async (courseId, status) => {
        if (DEMO_MODE) {
          set((state) => ({ courses: state.courses.map((c) => (c.id === courseId ? { ...c, status } : c)) }));
          return;
        }
        const supabase = createSupabaseBrowserClient();
        await supabase.from("courses").update({ status }).eq("id", courseId);
        await get().initialize(true);
      },
      createModule: async (courseId, title, order) => {
        if (DEMO_MODE) {
          const id = uid("m");
          set((state) => ({ modules: [{ id, courseId, title, order }, ...state.modules] }));
          return id;
        }
        const supabase = createSupabaseBrowserClient();
        const res = await supabase.from("modules").insert({ course_id: courseId, title, sort_order: order }).select("id").single();
        if (res.error || !res.data) throw new Error(res.error?.message ?? "No se pudo crear modulo");
        await get().initialize(true);
        return res.data.id;
      },
      createLesson: async (courseId, input) => {
        if (DEMO_MODE) {
          const id = uid("l");
          set((state) => ({
            lessons: [{
              id,
              courseId,
              moduleId: input.moduleId,
              title: input.title,
              type: input.type,
              contentUrl: input.contentUrl,
              materialUrl: input.filePath,
              textContent: input.textContent,
              durationMinutes: 10,
              order: input.sortOrder,
              isPreview: false,
            }, ...state.lessons],
          }));
          return id;
        }
        const supabase = createSupabaseBrowserClient();
        const res = await supabase.from("lessons").insert({
          module_id: input.moduleId,
          title: input.title,
          type: input.type,
          content_url: input.type === "video" ? input.contentUrl : null,
          file_path: input.type === "pdf" ? input.filePath : null,
          text_content: input.type === "text" ? input.textContent : null,
          sort_order: input.sortOrder,
          duration_minutes: 10,
        }).select("id").single();
        if (res.error || !res.data) throw new Error(res.error?.message ?? "No se pudo crear leccion");
        await get().initialize(true);
        return res.data.id;
      },
      updateLesson: async (lessonId, input) => {
        if (DEMO_MODE) {
          set((state) => ({
            lessons: state.lessons.map((l) => l.id === lessonId ? {
              ...l,
              title: input.title ?? l.title,
              type: (input.type as any) ?? l.type,
              contentUrl: input.contentUrl ?? l.contentUrl,
              materialUrl: input.filePath ?? l.materialUrl,
              textContent: input.textContent ?? l.textContent,
              order: input.sortOrder ?? l.order,
            } : l),
          }));
          return;
        }
        const supabase = createSupabaseBrowserClient();
        await supabase.from("lessons").update({
          title: input.title,
          type: input.type,
          content_url: input.type === "video" ? input.contentUrl : null,
          file_path: input.type === "pdf" ? input.filePath : null,
          text_content: input.type === "text" ? input.textContent : null,
          sort_order: input.sortOrder,
        }).eq("id", lessonId);
        await get().initialize(true);
      },
      deleteLesson: async (lessonId) => {
        if (DEMO_MODE) {
          set((state) => ({ lessons: state.lessons.filter((l) => l.id !== lessonId) }));
          return;
        }
        const supabase = createSupabaseBrowserClient();
        await supabase.from("lessons").delete().eq("id", lessonId);
        await get().initialize(true);
      },
      purchaseCourse: async (courseId, coupon) => {
        const currentUser = get().getCurrentUser();
        if (!currentUser) return { ok: false, message: "Inicia sesion para comprar" };
        if (currentUser.role !== "student") return { ok: false, message: "Solo alumnos pueden comprar" };
        const already = get().enrollments.some((e) => e.courseId === courseId && e.userId === currentUser.id);
        if (already) return { ok: false, message: "Ya tienes este curso" };
        const course = get().courses.find((c) => c.id === courseId);
        if (!course) return { ok: false, message: "Curso no encontrado" };

        const basePrice = withDiscount(course.price, course.discountPercent);
        const couponApplied = coupon && course.couponCode && course.couponDiscountPercent && coupon.toUpperCase() === course.couponCode.toUpperCase();
        const finalPrice = couponApplied ? withDiscount(basePrice, course.couponDiscountPercent) : basePrice;

        if (DEMO_MODE) {
          set((state) => ({ enrollments: [{ id: uid("e"), userId: currentUser.id, courseId, purchasedAt: new Date().toISOString(), pricePaid: finalPrice, paymentProvider: "demo" }, ...state.enrollments] }));
          return { ok: true, message: `Compra demo confirmada por ${finalPrice}` };
        }

        const supabase = createSupabaseBrowserClient();
        const res = await supabase.from("enrollments").insert({ course_id: courseId, student_id: currentUser.id, price_paid: finalPrice, payment_provider: "demo" });
        if (res.error) return { ok: false, message: res.error.message };
        await get().initialize(true);
        return { ok: true, message: `Compra demo confirmada por ${finalPrice}` };
      },
      toggleLessonProgress: async (courseId, lessonId, completed) => {
        const currentUser = get().getCurrentUser();
        if (!currentUser) return;
        const enrollment = get().enrollments.find((e) => e.userId === currentUser.id && e.courseId === courseId);
        if (!enrollment) return;
        const existing = get().lessonProgress.find((lp) => lp.lessonId === lessonId && lp.enrollmentId === enrollment.id);

        if (DEMO_MODE) {
          if (completed && !existing) {
            set((state) => ({ lessonProgress: [{ id: uid("lp"), enrollmentId: enrollment.id, lessonId, completedAt: new Date().toISOString() }, ...state.lessonProgress] }));
          }
          if (!completed && existing) {
            set((state) => ({ lessonProgress: state.lessonProgress.filter((lp) => lp.id !== existing.id) }));
          }
          return;
        }

        const supabase = createSupabaseBrowserClient();
        if (completed) {
          await supabase.from("lesson_progress").upsert({ lesson_id: lessonId, student_id: currentUser.id, completed: true }, { onConflict: "lesson_id,student_id" });
        } else {
          await supabase.from("lesson_progress").delete().eq("lesson_id", lessonId).eq("student_id", currentUser.id);
        }
        await get().initialize(true);
      },
      submitReview: async (courseId, rating, comment) => {
        const currentUser = get().getCurrentUser();
        if (!currentUser) return { ok: false, message: "Inicia sesion" };
        const enrollment = get().enrollments.find((e) => e.courseId === courseId && e.userId === currentUser.id);
        if (!enrollment) return { ok: false, message: "Debes comprar primero" };

        const totalLessons = get().lessons.filter((l) => l.courseId === courseId).length;
        const completedLessons = get().lessonProgress.filter((lp) => lp.enrollmentId === enrollment.id && get().lessons.some((l) => l.id === lp.lessonId && l.courseId === courseId)).length;
        if (totalLessons > 0 && completedLessons < totalLessons) return { ok: false, message: "Completa todas las lecciones para reseñar" };

        if (DEMO_MODE) {
          const existing = get().reviews.find((r) => r.courseId === courseId && r.userId === currentUser.id);
          set((state) => {
            const next = existing
              ? state.reviews.map((r) => r.id === existing.id ? { ...r, rating, comment, createdAt: new Date().toISOString() } : r)
              : [{ id: uid("r"), courseId, userId: currentUser.id, rating, comment, createdAt: new Date().toISOString() }, ...state.reviews];
            const courseReviews = next.filter((r) => r.courseId === courseId);
            const avg = courseReviews.reduce((a, r) => a + r.rating, 0) / Math.max(courseReviews.length, 1);
            return { reviews: next, courses: state.courses.map((c) => c.id === courseId ? { ...c, rating: Number(avg.toFixed(1)) } : c) };
          });
          return { ok: true, message: "Reseña guardada" };
        }

        const supabase = createSupabaseBrowserClient();
        const upsert = await supabase.from("reviews").upsert({ course_id: courseId, student_id: currentUser.id, rating, comment }, { onConflict: "course_id,student_id" });
        if (upsert.error) return { ok: false, message: upsert.error.message };
        const ratings = (await supabase.from("reviews").select("rating").eq("course_id", courseId)).data ?? [];
        const avg = ratings.reduce((acc: number, item: any) => acc + item.rating, 0) / Math.max(ratings.length, 1);
        await supabase.from("courses").update({ rating: Number(avg.toFixed(1)) }).eq("id", courseId);
        await get().initialize(true);
        return { ok: true, message: "Reseña guardada" };
      },
      createBanner: async (banner) => {
        if (DEMO_MODE) {
          set((state) => ({ banners: [{ ...banner, id: uid("b") }, ...state.banners] }));
          return;
        }
        const supabase = createSupabaseBrowserClient();
        await supabase.from("banners").insert({ title: banner.title, subtitle: banner.subtitle, badge_text: banner.badgeText, cta_text: banner.ctaText, cta_link: banner.ctaLink, enabled: banner.enabled, sort_order: banner.order });
        await get().initialize(true);
      },
      updateBanner: async (id, banner) => {
        if (DEMO_MODE) {
          set((state) => ({ banners: state.banners.map((b) => (b.id === id ? { ...banner, id } : b)) }));
          return;
        }
        const supabase = createSupabaseBrowserClient();
        await supabase.from("banners").update({ title: banner.title, subtitle: banner.subtitle, badge_text: banner.badgeText, cta_text: banner.ctaText, cta_link: banner.ctaLink, enabled: banner.enabled, sort_order: banner.order }).eq("id", id);
        await get().initialize(true);
      },
      deleteBanner: async (id) => {
        if (DEMO_MODE) {
          set((state) => ({ banners: state.banners.filter((b) => b.id !== id) }));
          return;
        }
        const supabase = createSupabaseBrowserClient();
        await supabase.from("banners").delete().eq("id", id);
        await get().initialize(true);
      },
      toggleTeacherVerified: async (userId, verified) => {
        await get().setUserRole(userId, verified ? "teacher" : "student");
      },
    }),
    {
      name: "learnix-demo-store",
      storage: createJSONStorage(() => (typeof window === "undefined" ? noopStorage : localStorage)),
      partialize: (state) => ({
        initialized: state.initialized,
        currentUserId: state.currentUserId,
        users: state.users,
        teacherProfiles: state.teacherProfiles,
        courses: state.courses,
        modules: state.modules,
        lessons: state.lessons,
        enrollments: state.enrollments,
        lessonProgress: state.lessonProgress,
        reviews: state.reviews,
        banners: state.banners,
        reports: state.reports,
      }),
    },
  ),
);

export function useCurrentUser() {
  return useLearnixStore((state) => state.getCurrentUser());
}
