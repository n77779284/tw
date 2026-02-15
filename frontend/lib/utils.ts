import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { FieldValues, UseFormReturn } from "react-hook-form";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function createSubmitHandlerWithZodFallback<T extends FieldValues>(
  form: UseFormReturn<T>,
  onSubmit: (data: T) => void | Promise<void>
) {
  return form.handleSubmit(onSubmit);
}

export const stringToColor = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  let color = "#";
  for (let i = 0; i < 3; i++) {
    const value = (hash >> (i * 8)) & 0xff;
    color += ("00" + value.toString(16)).slice(-2);
  }
  return color;
};