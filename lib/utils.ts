import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatArs(value: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}

export function percentageOff(discountPercent?: number) {
  if (!discountPercent || discountPercent <= 0) return null;
  return `${discountPercent}% OFF`;
}

export function withDiscount(price: number, discountPercent?: number) {
  if (!discountPercent || discountPercent <= 0) return price;
  return Math.round(price * (1 - discountPercent / 100));
}

export function calcProgress(completed: number, total: number) {
  if (!total) return 0;
  return Math.round((completed / total) * 100);
}

export function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  return "Ocurrió un error inesperado";
}


