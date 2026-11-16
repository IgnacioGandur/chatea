import classes from "~/css/classes.module.css";
import styles from "./FloatingCurrentConversation.module.css";

export default function EmptyMessagesList() {
    return (
        <div
            className={`
            ${styles.noMessages}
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
                inbox
            </span>
            <p
                className={`
                ${styles.para}
                ${classes.textSecondarySmallItalicDimmedCentered}
                `}
            >
                This conversation doesn't have messages.
            </p>
        </div>
    );
}
