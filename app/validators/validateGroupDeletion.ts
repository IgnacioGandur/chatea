import conversationModel from "~/db/conversation.model";
import * as z from "zod";
import participantModel from "~/db/participant.model";

export default async function validateGroupDeletion(
    conversationId: number,
    loggedUserId: number,
) {
    return await z
        .object({
            conversationId: z.number("Conversation ID should be an integer."),
            loggedUserId: z.number("Logged user ID should be an integer."),
        })
        .superRefine(async (value, ctx) => {
            // conversation exist.
            const conversation = await conversationModel.getById(
                value.conversationId,
            );

            if (!conversation) {
                ctx.addIssue({
                    code: "custom",
                    path: ["conversationId"],
                    message: "The conversation doesn't exist.",
                });
                return;
            }

            // logged user is part of conversation.
            const participant =
                await participantModel.getParticipantByUserIdAndConversationId(
                    value.loggedUserId,
                    value.conversationId,
                );

            if (!participant) {
                ctx.addIssue({
                    code: "custom",
                    path: ["loggedUserId"],
                    message: "You are not a part of this conversation.",
                });
                return;
            }

            // logged user is conversation owner.
            if (participant.role !== "OWNER") {
                ctx.addIssue({
                    code: "custom",
                    path: ["loggedUserId"],
                    message: "Only the group owner can delete this group.",
                });
                return;
            }
        })
        .safeParseAsync({ conversationId, loggedUserId });
}
