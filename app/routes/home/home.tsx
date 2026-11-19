import type { Route } from "./+types/home";
import Blob from "~/components/blob/Blob";
import styles from "./home.module.css";
import classes from "~/css/classes.module.css";
import { getSession } from "~/session.server";
import { NavLink, redirect } from "react-router";
import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import type { MaterialSymbol } from "material-symbols";

export async function loader({ request }: Route.LoaderArgs) {
    const session = await getSession(request.headers.get("Cookie"));

    if (session.has("userId")) {
        throw redirect("/dashboard");
    }

    return null;
}

type Link = {
    icon: MaterialSymbol;
    text: string;
    to: `/${string}`;
};

export default function Home({}: Route.ComponentProps) {
    const links: Link[] = [
        {
            to: "/register",
            icon: "signature",
            text: "register",
        },
        {
            to: "/login",
            icon: "login",
            text: "login",
        },
    ];

    return (
        <main
            className={`
            ${styles.home}
            ${classes.flexColumnCenter}
            `}
        >
            <title>Welcome to Chateá!</title>
            <meta
                name="description"
                content="Welcome to Chateá! A simple messaging app to stay connected with your friends or meet new people!"
            />
            <h1
                className={`
                ${styles.title}
                ${classes.textWithMainColorsGradient}
                `}
            >
                Chat your way, every day. Chateá!
            </h1>
            <div
                className={`
                ${classes.flexColumnCenter}
                ${styles.logoContainer}
                `}
            >
                <div className={styles.blobBackground}></div>
                <div
                    className={`
                    ${styles.blobWrapper}
                    ${classes.flexColumnCenter}
                    `}
                >
                    <Blob className={styles.blob} glowIntensity="35px">
                        <div className={styles.iconInsideBlob}></div>
                    </Blob>
                </div>
            </div>
            <p className={styles.paragraph}>
                Chateá! A simple messaging app to stay connected with your
                friends from all over the world!
            </p>
            <div
                className={`
                ${styles.links}
                ${classes.flexRow}
                `}
            >
                {links.map((l) => {
                    return (
                        <NavLink
                            to={l.to}
                            key={l.to}
                            className={`
                            ${styles.link}
                            ${classes.flexRowCenter}
                            ${classes.outline1}
                            `}
                        >
                            <GoogleIcon className={styles.icon} icon={l.icon} />
                            <span className={styles.text}>{l.text}</span>
                        </NavLink>
                    );
                })}
            </div>
        </main>
    );
}
