import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import type { FieldValues, UseFormReturn } from "react-hook-form"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Zod 4 uses error.issues; @hookform/resolvers only checks error.errors and rethrows. This wrapper catches that and sets field errors so they show inline. */
export function createSubmitHandlerWithZodFallback<T extends FieldValues>(
  form: UseFormReturn<T>,
  onSubmit: (data: T) => void | Promise<void>,
  onInvalid?: (errors: Record<string, unknown>) => void
) {
  return (e: React.FormEvent<HTMLFormElement>) => {
    const result = form.handleSubmit(onSubmit as (data: T) => void, onInvalid)(e)
    const prom = result as Promise<void> | undefined
    if (prom?.catch) {
      prom.catch((err: unknown) => {
        if (err && typeof err === "object") {
          const zerr = err as {
            issues?: Array<{ path: (string | number)[]; message: string }>
            errors?: Array<{ path: (string | number)[]; message: string }>
          }
          const issues = zerr.issues ?? zerr.errors
          if (Array.isArray(issues)) {
            issues.forEach((issue) => {
              const path = issue.path.map((p) => String(p)).join(".")
              if (path) form.setError(path as never, { message: issue.message })
            })
            return
          }
        }
        throw err
      })
    }
  }
}
