import { NavLink } from "react-router";
import classes from "~/css/classes.module.css";
import styles from "./ConversationsSidebar.module.css";

export default function EmptyConversationsSidebar({
    className,
}: {
    className?: string;
}) {
    return (
        <div
            className={`
            ${styles.sidebar}
            ${styles.emptySidebar}
            ${classes.flexColumnCenter}
            ${className ?? ""}
            `}
        >
            <span
                className={`
                material-symbols-rounded
                ${styles.icon}
                ${classes.textWithMainColorsGradient}
                `}
            >
                inbox
            </span>
            <p
                className={`
                ${styles.title}
                `}
            >
                No conversations yet...
            </p>
            <NavLink
                className={classes.textSmallSecondary}
                to="/users"
            >
                Find people to chat with here!
            </NavLink>
        </div>
    );
}
