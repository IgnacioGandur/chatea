import type { Route } from "./+types/guest-users-only";
import { Outlet, redirect } from "react-router";
import { getLoggedUserId } from "~/utils/getLoggedUserId";

export async function loader({ request }: Route.LoaderArgs) {
    const { loggedUserId } = await getLoggedUserId(request);

    if (loggedUserId) {
        throw redirect("/dashboard");
    }

    return null;
}

export default function GuestUsersOnly() {
    return <Outlet />;
}
