import ConversationsSidebarList from "./ConversationsSidebarList";
import { ConversationsSidebarSkeleton } from "./ConversationsSidebarSkeleton";
import type { UserConversationsPage } from "~/db/conversation.types";
import styles from "./ConversationsSidebar.module.css";
import classes from "~/css/classes.module.css";
import { Await } from "react-router";
import { Suspense } from "react";
import ConversationsSidebarEmpty from "./ConversationsSidebarEmpty";

interface ConversationsSidebarProps {
    className?: string;
    conversationsPagePromise: Promise<UserConversationsPage>;
    titleOrUsername: string;
    filter: string;
}

export default function ConversationsSidebar({
    conversationsPagePromise,
    className,
    titleOrUsername,
    filter,
}: ConversationsSidebarProps) {
    return (
        <Suspense fallback={<ConversationsSidebarSkeleton />}>
            <Await resolve={conversationsPagePromise}>
                {(initialPage) => {
                    if (initialPage.conversations.length === 0) {
                        return (
                            <ConversationsSidebarEmpty
                                isSearchingConversations={!!titleOrUsername}
                                className={className}
                            />
                        );
                    }

                    return (
                        <aside
                            className={`
                            ${styles.sidebar}
                            ${classes.flexColumn}
                            ${className ?? ""}
                            `}
                        >
                            <ConversationsSidebarList
                                key={`conversations-${initialPage.conversations[0].id}-${titleOrUsername}-${filter}`}
                                initialPage={initialPage}
                                titleOrUsername={titleOrUsername}
                                filter={filter}
                            />
                        </aside>
                    );
                }}
            </Await>
        </Suspense>
    );
}
