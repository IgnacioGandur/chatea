import friendshipModel from "~/db/friendship.model";
import type { Route } from "./+types/route";

export async function loader({ request }: Route.LoaderArgs) {
    await new Promise((r) => setTimeout(r, 3000));
    const params = new URL(request.url).searchParams;
    const userAId = params.get("userAId") ?? "";
    const userBId = params.get("userBId") ?? "";

    const friendship = await friendshipModel.getFriendshipBetweenUserIds(
        Number(userAId),
        Number(userBId),
    );

    return friendship;
}
