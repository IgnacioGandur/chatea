import type { $ZodIssue } from "zod/v4/core";

export type ValidationErrorData = {
    success: false;
    message: string;
    errors: $ZodIssue[];
};

export function getValidationErrors(data: unknown): ValidationErrorData | null {
    if (typeof data !== "object" || data === null) return null;

    const d = data as Partial<ValidationErrorData>;

    if (d.success === false && d.message && Array.isArray(d.errors)) {
        return d as ValidationErrorData;
    }

    return null;
}
