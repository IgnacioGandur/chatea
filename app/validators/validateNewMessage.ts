import * as z from "zod";
import checkIfUserExistsById from "./custom-validators/checkIfUserExistsById";

const validateNewMessage = z.object({
    message: z
        .string()
        .trim()
        .nonempty("The message can't be empty.")
        .min(1, "The message should be at least 1 character long."),
    userAId: z
        .number("Message sender ID (userAId) has to be a number.")
        .refine(checkIfUserExistsById, "Message sender doesn't exist."),
    userBId: z
        .number("Message recipient ID (userBId) has to be a number.")
        .refine(checkIfUserExistsById, "Message recipient doesn't exist."),
});

export default validateNewMessage;
