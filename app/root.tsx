import { GoogleIcon } from "./components/google-icon/GoogleIcon";
// CSS
import styles from "./root.module.css";
import classes from "~/css/classes.module.css";

// General styles and variables
import "./css/app.css";
import "./css/variables.css";

// Google material symbols (icons)
import "material-symbols/rounded.css";

// Packages
import {
    isRouteErrorResponse,
    Links,
    Meta,
    Outlet,
    Scripts,
    ScrollRestoration,
    NavLink,
    useRevalidator,
} from "react-router";
import { Toaster } from "react-hot-toast";

// Session
import { getSession } from "./session.server";

// Db
import userModel from "~/db/user.model";

// Types
import type { Route } from "./+types/root";

// Assets
import friendshipModel from "./db/friendship.model";
import FloatingConversations from "./components/floating-conversations/FloatingConversations";
import faviconSvg from "/images/current_conversation_logo.svg";
import VerticalNavbar from "./components/vertical-navbar/VerticalNavbar";
import { MobileNavbar } from "./components/mobile-navbar/MobileNavbar";

export const links: Route.LinksFunction = () => [
    {
        rel: "icon",
        type: "image/svg+xml",
        href: faviconSvg,
    },
    {
        rel: "icon",
        type: "image/png",
        href: "/favicon-32x32.png",
        sizes: "32x32",
    },
    {
        rel: "icon",
        type: "image/png",
        href: "/favicon-16x16.png",
        sizes: "16x16",
    },
];

export async function loader({ request }: Route.LoaderArgs) {
    const session = await getSession(request.headers.get("Cookie"));
    const userId = session.get("userId");

    if (!userId) return { user: undefined };

    const user = await userModel.getById(userId, true);

    const friendshipRequestsPromise =
        friendshipModel.getPendingFriendshipRequestsForUser(userId);

    return { user, friendshipRequestsPromise };
}

export function Layout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <head>
                <meta charSet="utf-8" />
                <meta
                    name="viewport"
                    content="width=device-width, initial-scale=1"
                />
                <meta
                    name="description"
                    content="Chateá! A minimalist messaging app where you can meet new people to chat with. You can also create chat groups to share interests with people all over the world! We are waiting for you!"
                />
                <Meta />
                <Links />
            </head>
            <body>
                <Toaster position="top-center" />
                <VerticalNavbar />
                {children}
                <MobileNavbar />
                <ScrollRestoration />
                <FloatingConversations />
                <Scripts />
            </body>
        </html>
    );
}

export default function App() {
    return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
    const revalidator = useRevalidator();

    let h1Content;
    let message;
    let redirectOrTryAgain;

    if (isRouteErrorResponse(error)) {
        const { status, statusText } = error;
        h1Content = `${status} ${statusText}`;
        message =
            status === 404 ? "The page you are looking for doesn't exist." : "";
        redirectOrTryAgain = (
            <NavLink className={styles.link} to="/">
                <GoogleIcon icon="home" className={styles.icon} />
                <div className={styles.separator}></div>
                <span className={styles.text}>Go home</span>
            </NavLink>
        );
    } else if (error instanceof Error) {
        h1Content = `500 Server Error`;
        message = "Something went wrong, please try again later...";
        redirectOrTryAgain = (
            <button
                className={styles.button}
                disabled={revalidator.state === "loading"}
                onClick={() => revalidator.revalidate()}
            >
                <GoogleIcon
                    icon="sync"
                    className={[
                        styles.icon,
                        revalidator.state === "loading" && classes.spinIcon,
                    ].join(" ")}
                />
                <div className={styles.separator}></div>
                <span className={styles.text}>Try again</span>
            </button>
        );
    }

    return (
        <main
            className={[styles.errorBoundary, classes.flexColumnCenter].join(
                " ",
            )}
        >
            <title>An error happened | Chateá!</title>
            <meta
                name="description"
                content="Something went wrong, please try again later... "
            />
            <h1
                className={[
                    styles.title,
                    classes.textWithMainColorsGradient,
                ].join(" ")}
            >
                {h1Content}
            </h1>
            <p
                className={[styles.message, classes.textMainDimmedItalic].join(
                    " ",
                )}
            >
                {message}
            </p>
            {redirectOrTryAgain}
        </main>
    );
}
