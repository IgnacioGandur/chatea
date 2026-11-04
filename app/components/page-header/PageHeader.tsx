import type { ReactNode } from "react";
import type { MaterialSymbols } from "material-design-icons-literal-types";
import styles from "./PageHeader.module.css";

// NOTE: Use children when a value resolves from a promise, otherwise use a
// simple tag.

interface PageHeaderProps {
    title: string;
    icon: MaterialSymbols;
    children?: ReactNode;
}

export default function PageHeader({ title, icon, children }: PageHeaderProps) {
    return (
        <header className={styles.header}>
            <div className={styles.text}>
                <span className={`${styles.icon} material-symbols-rounded`}>
                    {icon}
                </span>
                <div className={styles.separator}></div>
                {children ? (
                    children
                ) : (
                    <h2 className={styles.title}>{title}</h2>
                )}
            </div>
        </header>
    );
}
