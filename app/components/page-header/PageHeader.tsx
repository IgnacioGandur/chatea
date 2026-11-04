import classes from "~/css/classes.module.css";
import { Suspense } from "react";
import type { MaterialSymbols } from "material-design-icons-literal-types";
import styles from "./PageHeader.module.css";
import { Await } from "react-router";

interface PageHeaderProps {
    title: string;
    icon: MaterialSymbols;
    resolve?: Promise<any>;
}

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

export default function PageHeader({ title, icon, resolve }: PageHeaderProps) {
    return (
        <header className={styles.header}>
            <div className={styles.text}>
                <span className={`${styles.icon} material-symbols-rounded`}>
                    {icon}
                </span>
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
        </header>
    );
}
