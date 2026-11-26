import { useLocation, Outlet, redirect } from "react-router";
import useRootData from "~/hooks/useRootData";

export default function OnlyLoggedUsers() {
    const location = useLocation();
    const rootData = useRootData();
    const user = rootData?.user;

    const params = new URLSearchParams({
        message: `The route: "${location.pathname}" is for logged users only .`,
    });

    const to = `/login?${params}`;

    if (!user) {
        return redirect(to);
    }

    return <Outlet />;
}
