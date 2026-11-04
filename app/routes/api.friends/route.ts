import { getLoggedUserId } from "~/utils/getLoggedUserId";
import type { Route } from "./+types/route";
import friendshipModel from "~/db/friendship.model";

export async function loader({ request }: Route.LoaderArgs) {
    console.log("api called");
    await new Promise((r) => setTimeout(r, 4000));

    const { loggedUserId } = await getLoggedUserId(request);
    const params = new URL(request.url).searchParams;
    const filter = params.get("filter") ?? "";
    const username = params.get("username") ?? "";
    const cursor = params.get("cursor") ?? "";

    return await friendshipModel.getFriendshipsPage(
        Number(loggedUserId),
        cursor ? Number(cursor) : undefined,
        filter,
        username,
    );
}
