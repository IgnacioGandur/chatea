import { destroySession, getSession } from "~/session.server";
import type { Route } from "./login/+types/Login";
import { redirect } from "react-router";

export async function action({ request }: Route.ActionArgs) {
    const session = await getSession(request.headers.get("Cookie"));
    const params = new URLSearchParams({
        message: "See you next time!",
    });

    const redirectTo = `/login?${params}`;

    return redirect(redirectTo, {
        headers: {
            "Set-Cookie": await destroySession(session),
        },
    });
}
