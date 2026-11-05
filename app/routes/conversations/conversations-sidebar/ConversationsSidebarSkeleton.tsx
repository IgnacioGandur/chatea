import { conversationsPageSize } from "~/db/pageSizes";
import classes from "~/css/classes.module.css";
import styles from "./ConversationsSidebar.module.css";

export function ConversationPreviewSkeleton() {
    return (
        <div
            aria-hidden
            className={styles.skeletonConversation}
        >
            <div
                aria-hidden
                className={`
                ${styles.skeletonPpf}
                ${classes.suspenseBackgroundAnimation}
                `}
            ></div>
            <div
                aria-hidden
                className={`
                ${styles.skeletonTitle}
                ${classes.suspenseBackgroundAnimation}
                `}
            >
                Conversation title
            </div>
            <div
                aria-hidden
                className={`
                ${styles.skeletonMessage}
                ${classes.suspenseBackgroundAnimation}
                `}
            >
                Last message in this conversation
            </div>
        </div>
    );
}

export function ConversationsSidebarSkeleton() {
    return (
        <aside
            className={`
            ${styles.sidebar}
            ${classes.flexColumn}
            `}
        >
            {Array.from({ length: conversationsPageSize }).map((_, i) => {
                return <ConversationPreviewSkeleton key={i} />;
            })}
        </aside>
    );
}
