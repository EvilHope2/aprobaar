import type {
  Banner,
  Course,
  Enrollment,
  Lesson,
  LessonProgress,
  Module,
  Report,
  Review,
  TeacherProfile,
  User,
} from "@/lib/types";

const now = new Date().toISOString();

export const seedUsers: User[] = [
  {
    id: "u_admin",
    name: "Admin Learnix",
    email: "admin@learnix.ar",
    password: "admin123",
    role: "admin",
    verifiedTeacher: true,
    createdAt: now,
  },
  {
    id: "u_teacher_1",
    name: "Sofía Gómez",
    email: "sofia@learnix.ar",
    password: "teacher123",
    role: "teacher",
    bio: "Profesora de matemática con enfoque práctico para secundaria.",
    verifiedTeacher: true,
    createdAt: now,
  },
  {
    id: "u_teacher_2",
    name: "Tomás Ríos",
    email: "tomas@learnix.ar",
    password: "teacher123",
    role: "teacher",
    bio: "Programación desde cero para adolescentes y adultos.",
    verifiedTeacher: false,
    createdAt: now,
  },
  {
    id: "u_student_1",
    name: "Lucía Pérez",
    email: "lucia@learnix.ar",
    password: "student123",
    role: "student",
    verifiedTeacher: false,
    createdAt: now,
  },
];

export const seedTeacherProfiles: TeacherProfile[] = [
  {
    id: "tp_1",
    userId: "u_teacher_1",
    headline: "Especialista en apoyo escolar",
    totalSalesDemo: 18,
    estimatedRevenueDemo: 580000,
  },
  {
    id: "tp_2",
    userId: "u_teacher_2",
    headline: "Instructor full-stack",
    totalSalesDemo: 9,
    estimatedRevenueDemo: 290000,
  },
];

export const seedCourses: Course[] = [
  {
    id: "c_mate_sec",
    teacherId: "u_teacher_1",
    title: "Matemática Secundaria Intensiva",
    subtitle: "Álgebra, funciones y resolución de parciales",
    description:
      "Curso orientado a estudiantes de secundaria que necesitan subir notas rápido con ejercicios reales.",
    status: "published",
    price: 65000,
    discountPercent: 25,
    category: "Apoyo Escolar",
    level: "Intermedio",
    rating: 4.7,
    durationMinutes: 420,
    type: "mixed",
    previewUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    learningPoints: [
      "Dominar ecuaciones lineales y cuadráticas",
      "Resolver funciones paso a paso",
      "Preparar evaluaciones con simulacros",
    ],
    couponCode: "VUELTAACLASE",
    couponDiscountPercent: 10,
    featured: true,
    trending: true,
    createdAt: now,
  },
  {
    id: "c_fisica",
    teacherId: "u_teacher_1",
    title: "Física para Exámenes Finales",
    subtitle: "Cinemática y dinámica explicadas simple",
    description: "Ideal para preparar recuperatorios y finales en poco tiempo.",
    status: "published",
    price: 54000,
    discountPercent: 15,
    category: "Apoyo Escolar",
    level: "Inicial",
    rating: 4.5,
    durationMinutes: 300,
    type: "video",
    previewUrl: "https://www.youtube.com/embed/iik25wqIuFo",
    learningPoints: ["Entender fórmulas clave", "Resolver ejercicios típicos"],
    featured: true,
    trending: false,
    createdAt: now,
  },
  {
    id: "c_python",
    teacherId: "u_teacher_2",
    title: "Python desde Cero",
    subtitle: "Primeros scripts, lógica y mini proyectos",
    description: "Aprendé programación práctica para empezar a trabajar en tecnología.",
    status: "published",
    price: 78000,
    discountPercent: 35,
    category: "Programación",
    level: "Inicial",
    rating: 4.8,
    durationMinutes: 540,
    type: "mixed",
    previewUrl: "https://www.youtube.com/embed/rfscVS0vtbw",
    learningPoints: [
      "Instalar y configurar entorno",
      "Variables, condicionales y loops",
      "Proyecto final utilizable",
    ],
    couponCode: "PYTHON10",
    couponDiscountPercent: 10,
    featured: true,
    trending: true,
    createdAt: now,
  },
  {
    id: "c_historia",
    teacherId: "u_teacher_1",
    title: "Historia Argentina para Secundaria",
    subtitle: "Línea de tiempo clara y técnicas de estudio",
    description: "Resumen total para rendir historia con seguridad.",
    status: "draft",
    price: 32000,
    discountPercent: 0,
    category: "Humanidades",
    level: "Inicial",
    rating: 0,
    durationMinutes: 180,
    type: "pdf",
    previewUrl: "https://www.youtube.com/embed/0YwxS3gTqts",
    learningPoints: ["Ordenar procesos históricos", "Responder consignas con método"],
    featured: false,
    trending: false,
    createdAt: now,
  },
];

export const seedModules: Module[] = [
  { id: "m1", courseId: "c_mate_sec", title: "Fundamentos", order: 1 },
  { id: "m2", courseId: "c_mate_sec", title: "Práctica de parciales", order: 2 },
  { id: "m3", courseId: "c_python", title: "Base de Python", order: 1 },
  { id: "m4", courseId: "c_python", title: "Proyecto final", order: 2 },
];

export const seedLessons: Lesson[] = [
  {
    id: "l1",
    courseId: "c_mate_sec",
    moduleId: "m1",
    title: "Ecuaciones lineales",
    type: "video",
    contentUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    durationMinutes: 35,
    order: 1,
    isPreview: true,
  },
  {
    id: "l2",
    courseId: "c_mate_sec",
    moduleId: "m1",
    title: "Guía PDF de funciones",
    type: "pdf",
    contentUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    materialUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    durationMinutes: 20,
    order: 2,
    isPreview: false,
  },
  {
    id: "l3",
    courseId: "c_python",
    moduleId: "m3",
    title: "Instalación y primer script",
    type: "video",
    contentUrl: "https://www.youtube.com/embed/rfscVS0vtbw",
    durationMinutes: 25,
    order: 1,
    isPreview: true,
  },
  {
    id: "l4",
    courseId: "c_python",
    moduleId: "m4",
    title: "Checklist proyecto final",
    type: "text",
    textContent:
      "Creá un script CLI que lea un archivo CSV y genere un resumen en JSON. Subilo a GitHub y documentá cómo ejecutarlo.",
    durationMinutes: 30,
    order: 1,
    isPreview: false,
  },
];

export const seedEnrollments: Enrollment[] = [
  {
    id: "e1",
    userId: "u_student_1",
    courseId: "c_mate_sec",
    purchasedAt: now,
    pricePaid: 48750,
    paymentProvider: "demo",
  },
];

export const seedLessonProgress: LessonProgress[] = [
  {
    id: "lp1",
    enrollmentId: "e1",
    lessonId: "l1",
    completedAt: now,
  },
];

export const seedReviews: Review[] = [
  {
    id: "r1",
    courseId: "c_mate_sec",
    userId: "u_student_1",
    rating: 5,
    comment: "Muy claro y directo. Me ayudó a aprobar el parcial.",
    createdAt: now,
  },
];

export const seedBanners: Banner[] = [
  {
    id: "b1",
    title: "Volvé al cole con descuentos fuertes",
    subtitle: "Cursos de apoyo escolar y habilidades digitales con hasta 35% OFF.",
    ctaText: "Explorar cursos",
    ctaLink: "/cursos",
    badgeText: "Promo Marzo",
    enabled: true,
    order: 1,
  },
  {
    id: "b2",
    title: "Sumate como docente en Learnix",
    subtitle: "Publicá tu curso y empezá a vender en todo Argentina.",
    ctaText: "Ir al panel docente",
    ctaLink: "/panel-docente",
    badgeText: "Marketplace abierto",
    enabled: true,
    order: 2,
  },
];

export const seedReports: Report[] = [
  {
    id: "rep_1",
    courseId: "c_fisica",
    userId: "u_student_1",
    reason: "Link de recurso roto en el módulo 2",
    createdAt: now,
  },
];


