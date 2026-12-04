import type { Route } from "./+types/only-logged-users";
import { Outlet, redirect } from "react-router";
import { getLoggedUserId } from "~/utils/getLoggedUserId";

export async function loader({ request, url }: Route.LoaderArgs) {
    const { loggedUserId } = await getLoggedUserId(request);

    const params = new URLSearchParams({
        message: `Only logged users can access the route: "${url.pathname}".`,
    });

    if (!loggedUserId) {
        throw redirect(`/login?${params}`);
    }

    return null;
}

export default function OnlyLoggedUsers() {
    return <Outlet />;
}
