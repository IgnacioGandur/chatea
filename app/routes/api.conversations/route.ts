import conversationModel from "~/db/conversation.model";
import type { Route } from "./+types/route";
import { getLoggedUserId } from "~/utils/getLoggedUserId";

export async function loader({ request }: Route.LoaderArgs) {
    const { loggedUserId } = await getLoggedUserId(request);
    const params = new URL(request.url).searchParams;
    const cursor = params.get("cursor") ?? undefined;
    const q = params.get("q") ?? "";
    const filter = params.get("filter") ?? "";

    // return await new Promise((resolve) => {
    //     setTimeout(() => {
    //         resolve(
    //             conversationModel.getUserConversationsPage(
    //                 Number(loggedUserId),
    //                 q,
    //                 filter,
    //                 cursor ? Number(cursor) : undefined,
    //             ),
    //         );
    //     }, 4000);
    // });

    return await conversationModel.getUserConversationsPage(
        Number(loggedUserId),
        q,
        filter,
        cursor ? Number(cursor) : undefined,
    );
}
