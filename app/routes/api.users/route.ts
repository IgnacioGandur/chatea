import userModel from "~/db/user.model";
import type { Route } from "./+types/route";

export async function loader({ request }: Route.LoaderArgs) {
    await new Promise((r) => setTimeout(r, 3000));

    const params = new URL(request.url).searchParams;
    const cursor = params.get("cursor");
    const username = params.get("username") ?? "";
    const filter = params.get("filter") ?? "";

    return await userModel.getUsersPage(
        username,
        filter,
        cursor ? Number(cursor) : undefined,
    );
}
