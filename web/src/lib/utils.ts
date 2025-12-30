import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function gradeNumberToLabel(gradeNumber?: number | null) {
  if (!gradeNumber) return "미지정";
  if (gradeNumber >= 1 && gradeNumber <= 6) {
    return `초${gradeNumber}`;
  }
  if (gradeNumber >= 7 && gradeNumber <= 9) {
    return `중${gradeNumber - 6}`;
  }
  if (gradeNumber >= 10 && gradeNumber <= 12) {
    return `고${gradeNumber - 9}`;
  }
  return `${gradeNumber}학년`;
}
