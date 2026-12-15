import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import { NavLink, useAsyncError, useRevalidator } from "react-router";
import styles from "./LoaderErrorElement.module.css";
import classes from "~/css/classes.module.css";
import type { MaterialSymbol } from "material-symbols";

interface LoaderErrorElementProps {
    title: string;
    icon: MaterialSymbol;
}

export default function LoaderErrorElement({
    title,
    icon,
}: LoaderErrorElementProps) {
    const error = useAsyncError() as { message?: string };
    const revalidator = useRevalidator();

    const isRetrying = revalidator.state === "loading";

    return (
        <section className={styles.error}>
            <title>We were not able to load this page... | Chateá!</title>
            <meta
                name="description"
                content="Something went wrong when loading this page."
            />
            <h1
                className={`
                ${styles.title}
                ${classes.titleMain}
                `}
            >
                {title}
            </h1>
            <p
                className={`
                ${styles.message}
                ${classes.subText}
                `}
            >
                {isRetrying
                    ? "Trying again..."
                    : error?.message ||
                      "An unexpected error while trying to retrieve users from the datbase."}
            </p>
            <GoogleIcon
                icon={isRetrying ? "autorenew" : icon}
                className={`
                ${styles.mainIcon}
                ${isRetrying ? classes.spinIcon : ""}
                ${classes.iconWithGradientColors}
                `}
            />
            <div
                className={`
                    ${styles.buttons}
                    ${classes.flexRowCenter}
                `}
            >
                <NavLink
                    to="/"
                    className={`
                        ${styles.button}
                        ${classes.flexRowCenter}
                        ${classes.buttonHoverStyleMainColor}
                    `}
                >
                    <GoogleIcon icon="home" className={styles.icon} />
                    <span className={styles.text}>Go Home</span>
                </NavLink>
                <button
                    className={`
                            ${styles.button}
                            ${classes.flexRowCenter}
                            ${classes.buttonHoverStyleMainColor}
                        `}
                    onClick={() => revalidator.revalidate()}
                >
                    <GoogleIcon icon="autorenew" className={styles.icon} />
                    <span className={styles.text}>Try again</span>
                </button>
            </div>
        </section>
    );
}
