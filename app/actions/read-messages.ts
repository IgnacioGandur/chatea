import messagesModel from "~/db/message.model";
import { getLoggedUserId } from "~/utils/getLoggedUserId";
import type { Route } from "./+types/read-messages";

export async function action({ request, params }: Route.ActionArgs) {
    const { id: conversationId } = params;
    const { loggedUserId } = await getLoggedUserId(request);

    return await messagesModel.readMessages(
        Number(conversationId),
        Number(loggedUserId),
    );
}
