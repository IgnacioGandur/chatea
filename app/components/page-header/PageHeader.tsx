import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import type { ReactNode } from "react";
import classes from "~/css/classes.module.css";
import { Suspense } from "react";
import type { MaterialSymbol } from "material-symbols";
import styles from "./PageHeader.module.css";
import { Await } from "react-router";

interface PageHeaderSuspenseLoaderProps {
    text: string;
}

function PageHeaderSuspenseLoader({ text }: PageHeaderSuspenseLoaderProps) {
    return (
        <div
            className={`
            ${styles.suspenseTitle}
            ${classes.flexRowStartCenter}
            `}
        >
            <span
                className={`
                ${styles.count}
                ${classes.suspenseBackgroundAnimation}
                `}
            >
                0
            </span>
            <h2 className={styles.text}>{text}</h2>
        </div>
    );
}

interface PageHeaderProps {
    title: string;
    icon: MaterialSymbol;
    resolve?: Promise<any>;
    className?: string;
    children?: ReactNode;
}

export default function PageHeader({
    title,
    icon,
    resolve,
    className,
    children,
}: PageHeaderProps) {
    return (
        <header
            className={`
            ${styles.header}
            ${className ?? ""}
            `}
        >
            <div className={styles.text}>
                <GoogleIcon icon={icon} className={styles.icon} />
                <div className={styles.separator}></div>
                {resolve ? (
                    <Suspense
                        fallback={<PageHeaderSuspenseLoader text={title} />}
                    >
                        <Await resolve={resolve}>
                            {(data) => {
                                return (
                                    <h2 className={styles.title}>
                                        {data}{" "}
                                        {data === 1
                                            ? title.slice(0, -1)
                                            : title}
                                    </h2>
                                );
                            }}
                        </Await>
                    </Suspense>
                ) : (
                    <h2 className={styles.title}>{title}</h2>
                )}
            </div>
            {children}
        </header>
    );
}
