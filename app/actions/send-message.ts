import { getSession } from "~/session.server";
import type { Route } from "./+types/send-message";
import validateNewMessage from "~/validators/validateNewMessage";
import conversationModel from "~/db/conversation.model";
import { redirect } from "react-router";
import messageModel from "~/db/message.model";
import { getLoggedUserId } from "~/utils/getLoggedUserId";

type FormValues = {
    userAId: string;
    userBId: string;
    message: string;
};

export async function action({ request }: Route.ActionArgs) {
    const { loggedUserId: userId } = await getLoggedUserId(request);

    if (!userId) return;

    const data = await request.formData();
    const values = Object.fromEntries(data) as FormValues;

    values.userAId = userId;

    const validateMessage = await validateNewMessage.safeParseAsync(values);

    if (!validateMessage.success) {
        return {
            success: false,
            message: "We were not able to send your message: ",
            errors: validateMessage.error.issues,
            isSendingMessage: true,
        };
    }

    // Check if there's already a private conversation between the 2 users.
    const conversationExists =
        await conversationModel.getConversationBetweenParticipants(
            userId,
            values.userBId,
        );

    if (conversationExists) {
        await messageModel.create(
            conversationExists.id,
            values.message,
            userId,
        );

        return redirect(`/conversations/${conversationExists.id}`);
    }

    const createdConversation = await conversationModel.create(
        userId,
        values.userBId,
        values.message,
        false,
    );

    return redirect(`/conversations/${createdConversation.id}`);
}
