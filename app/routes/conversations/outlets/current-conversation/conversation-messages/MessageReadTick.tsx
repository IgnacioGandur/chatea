import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import type { StateMessage } from "./ConversationMessages";
import styles from "./ConversationMessages.module.css";

interface MessageReadTickProps {
    m: StateMessage;
    className?: string;
}

export default function MessageReadTick({
    className,
    m,
}: MessageReadTickProps) {
    return (
        <GoogleIcon
            icon={m.isRead ? "done_all" : "check"}
            className={[styles.readIcon, className ?? ""].join(" ")}
            ariaLabel={m.isRead ? "Message read" : "Message unread"}
            title={m.isRead ? "Message read" : "Message unread"}
        />
    );
}
