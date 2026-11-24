import { GoogleIcon } from "../google-icon/GoogleIcon";
import { NavLink } from "react-router";
import styles from "./EmptySection.module.css";
import type { MaterialSymbol } from "material-symbols";

interface EmptySectionProps {
    className?: string;
    message: string;
    linkMessage?: string;
    linkPath?: string;
    icon: MaterialSymbol;
}

export default function EmptySection({
    className,
    message,
    linkMessage,
    linkPath,
    icon,
}: EmptySectionProps) {
    return (
        <section className={`${styles.empty} ${className ? className : ""}`}>
            <h1 className={styles.title}>{message}</h1>
            <GoogleIcon icon={icon} className={styles.icon} />
            {linkMessage && linkPath ? (
                <NavLink className={styles.link} to={linkPath}>
                    {linkMessage}
                </NavLink>
            ) : null}
        </section>
    );
}
