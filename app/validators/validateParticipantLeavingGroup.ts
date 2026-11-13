import groupModel from "~/db/groups.model";
import * as z from "zod";
import participantModel from "~/db/participant.model";

export default async function validateParticipantLeavingGroup(
    conversationId: number,
    loggedUserId: number,
) {
    return await z
        .object({
            conversationId: z.number("Conversation ID should be a number."),
            loggedUserId: z.number("User ID should be a number."),
        })
        .superRefine(async (data, ctx) => {
            // check if conversation exists.
            const conversation = await groupModel.getGroupById(
                data.conversationId,
            );

            if (!conversation) {
                ctx.addIssue({
                    code: "custom",
                    path: ["conversationId"],
                    message: "The conversation doesn't exist.",
                });
                return;
            }

            const participant =
                await participantModel.getParticipantByUserIdAndConversationId(
                    data.loggedUserId,
                    data.conversationId,
                );

            if (!participant) {
                ctx.addIssue({
                    code: "custom",
                    path: ["loggedUserId"],
                    message: "You are not a part of this conversation.",
                });
                return;
            }

            // check if participant exists.
        })
        .safeParseAsync({
            conversationId,
            loggedUserId,
        });
}
