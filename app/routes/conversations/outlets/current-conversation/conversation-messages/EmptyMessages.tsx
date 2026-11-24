import type { ReactNode } from "react";
import currentConversationStyles from "../CurrentConversation.module.css";
import classes from "~/css/classes.module.css";
import styles from "./ConversationMessages.module.css";

interface EmptyMessagesProps {
    children: ReactNode;
}

export default function EmptyMessages({ children }: EmptyMessagesProps) {
    return (
        <>
            <div
                className={`
                ${styles.emptyMessages}
                ${currentConversationStyles.noMessages}
                ${classes.flexColumnCenter}
                `}
            >
                <h1 className={styles.title}>
                    This conversation doesn't have messages.
                </h1>
            </div>
            {children}
        </>
    );
}
