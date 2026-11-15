import type { StateMessage } from "./ConversationMessages";
import styles from "./ConversationMessages.module.css";

interface MessageReadTickProps {
    m: StateMessage;
}

export default function MessageReadTick({ m }: MessageReadTickProps) {
    return (
        <span
            title={m.isRead ? "Message read" : "Message unread"}
            aria-label={m.isRead ? "Message read" : "Message unread"}
            className={`
            material-symbols-rounded
            ${styles.readIcon}
            `}
        >
            {m.isRead ? "done_all" : "check"}
        </span>
    );
}
