import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import classes from "~/css/classes.module.css";
import styles from "./FloatingCurrentConversation.module.css";

interface LoadMoreMessagesButtonProps {
    loadMoreMessages: () => void;
}

export default function LoadMoreMessagesButton({
    loadMoreMessages,
}: LoadMoreMessagesButtonProps) {
    return (
        <li className={styles.buttonWrapper}>
            <button
                onClick={loadMoreMessages}
                className={`
                ${styles.loadMoreMessagesButton}
                ${classes.flexRowCenter}
                `}
            >
                <span
                    className={`
                    ${styles.text}
                    ${classes.textMainDimmedItalic}
                    `}
                >
                    Load more messages
                </span>
                <GoogleIcon icon="sync" className={styles.icon} />
            </button>
        </li>
    );
}
