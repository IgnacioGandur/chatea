import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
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
            <GoogleIcon
                icon="inbox"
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
                This conversation doesn't have messages.
            </p>
        </div>
    );
}
