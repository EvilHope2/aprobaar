import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Ingresá tu nombre"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
  role: z.enum(["student", "teacher"]),
});

export const profileSchema = z.object({
  name: z.string().min(2, "Nombre requerido"),
  bio: z.string().max(240, "Máximo 240 caracteres").optional(),
});

export const courseSchema = z.object({
  title: z.string().min(4, "Título muy corto"),
  subtitle: z.string().min(4, "Subtítulo requerido"),
  description: z.string().min(12, "Descripción muy corta"),
  category: z.string().min(2, "Categoría requerida"),
  level: z.enum(["Inicial", "Intermedio", "Avanzado"]),
  price: z.number().min(1000, "Precio inválido"),
  discountPercent: z.number().min(0).max(90),
  durationMinutes: z.number().min(10),
  type: z.enum(["video", "pdf", "mixed"]),
  previewUrl: z.string().url("URL inválida"),
  thumbnailUrl: z.string().url("URL inválida").optional().or(z.literal("")),
  couponCode: z.string().optional(),
  couponDiscountPercent: z.number().min(0).max(90).optional(),
  status: z.enum(["draft", "published", "hidden"]),
});

export const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().min(4, "Comentario corto").max(400, "Máximo 400 caracteres"),
});

export const bannerSchema = z.object({
  title: z.string().min(4),
  subtitle: z.string().min(4),
  ctaText: z.string().min(2),
  ctaLink: z.string().min(1),
  badgeText: z.string().min(2),
  enabled: z.boolean(),
  order: z.number().min(1),
});


