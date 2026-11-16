import classes from "~/css/classes.module.css";
import styles from "./FloatingConversationsList.module.css";

export default function FloatingConversationsListEmpty() {
    return (
        <div
            className={`
            ${styles.emptyConversations}
            ${classes.flexColumnCenter}
            `}
        >
            <span
                className={`
                material-symbols-rounded
                ${styles.icon}
                ${classes.textWithMainColorsGradient}
                `}
            >
                voice_selection_off
            </span>
            <p
                className={`
                ${styles.para}
                ${classes.textSecondarySmallItalicDimmedCentered}
                `}
            >
                You don't have conversations yet...
            </p>
        </div>
    );
}
