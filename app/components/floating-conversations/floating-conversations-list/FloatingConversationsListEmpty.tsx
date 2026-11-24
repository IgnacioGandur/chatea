import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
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
            <GoogleIcon
                icon="voice_selection_off"
                className={`
                ${styles.icon}
                ${classes.textWithMainColorsGradient}
                `}
            />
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
