import { NavLink } from "react-router";
import classes from "~/css/classes.module.css";
import styles from "./ConversationsSidebar.module.css";
import { GoogleIcon } from "~/components/google-icon/GoogleIcon";

export default function EmptyConversationsSidebar({
    className,
    isSearchingConversations,
}: {
    className?: string;
    isSearchingConversations: boolean;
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
            <GoogleIcon
                className={`
                ${styles.icon}
                ${classes.textWithMainColorsGradient}
                `}
                icon={isSearchingConversations ? "search_off" : "inbox"}
            />
            <p
                className={`
                ${styles.title}
                `}
            >
                {isSearchingConversations
                    ? "No matches found."
                    : "No conversations yet..."}
            </p>
            {!isSearchingConversations && (
                <NavLink className={classes.textSmallSecondary} to="/users">
                    Find people to chat with here!
                </NavLink>
            )}
        </div>
    );
}
