import { GoogleIcon } from "../google-icon/GoogleIcon";
import classes from "~/css/classes.module.css";
import styles from "./RouteErrorBoundary.module.css";
import { isRouteErrorResponse } from "react-router";

interface RouteErrorBoundaryProps {
    error: unknown;
    title: string;
}

export function RouteErrorBoundary({ error, title }: RouteErrorBoundaryProps) {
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
            </main>
        );
    }

    return (
        <main
            className={[styles.errorBoundary, classes.flexColumnCenter].join(
                " ",
            )}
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
