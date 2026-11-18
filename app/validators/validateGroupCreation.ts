import * as z from "zod";

export const validateGroupCreation = z.object({
    title: z
        .string("The group title should be a string.")
        .trim()
        .min(3, "Group title should be at least 3 characters long.")
        .max(30, "Group title should be 30 characters or fewer."),
    description: z
        .string("The group description should be a string.")
        .trim()
        .min(10, "Description should be at least 10 characters long.")
        .max(100, "Description should be 100 characters or fewer."),
});
