import { GoogleIcon } from "../google-icon/GoogleIcon";
import classes from "~/css/classes.module.css";
import styles from "./RouteErrorBoundary.module.css";
import { isRouteErrorResponse, useNavigate } from "react-router";
import { ButtonWithIconAndText } from "../button-with-icon-and-text/ButtonWithIconAndText";

interface RouteErrorBoundaryProps {
    error: unknown;
    title: string;
}

export function RouteErrorBoundary({ error, title }: RouteErrorBoundaryProps) {
    const navigate = useNavigate();

    const headTagsHtml = (
        <>
            <title>{title}</title>
            <meta
                name="description"
                content="We couldn't load the page you requested. It may not exist, or you may not have access to it."
            />
        </>
    );

    if (isRouteErrorResponse(error)) {
        return (
            <main
                className={[
                    styles.routeErrorBoundary,
                    classes.flexColumnCenter,
                ].join(" ")}
            >
                {headTagsHtml}
                <h1
                    className={[
                        styles.title,
                        classes.textWithMainColorsGradient,
                    ].join(" ")}
                >
                    {error.status} {error.statusText}
                </h1>
                {error.data?.message && (
                    <p
                        className={[
                            styles.errorMessage,
                            classes.textMainDimmedItalic,
                        ].join(" ")}
                    >
                        {error.data.message}
                    </p>
                )}
                <ButtonWithIconAndText
                    onClick={() => navigate(-1)}
                    className={styles.goBackButton}
                    icon="undo"
                    text="Go back"
                />
            </main>
        );
    }

    return (
        <main
            className={[
                styles.routeErrorBoundary,
                classes.flexColumnCenter,
            ].join(" ")}
        >
            {headTagsHtml}
            <GoogleIcon
                icon="bomb"
                className={[
                    styles.icon,
                    classes.textWithMainColorsGradient,
                ].join(" ")}
            />
            <h1
                className={[
                    styles.title,
                    classes.textWithMainColorsGradient,
                ].join(" ")}
            >
                Server error
            </h1>
            <p
                className={[
                    styles.errorMessage,
                    classes.textMainDimmedItalic,
                ].join(" ")}
            >
                Something went wrong in the server...
            </p>
        </main>
    );
}
