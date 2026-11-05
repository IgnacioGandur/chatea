import type { loader as LoadMoreConversationsLoader } from "~/routes/api.conversations/route";
import ScrollTopButton from "~/components/scroll-top-button/ScrollTopButton";
import ConversationPreview from "./conversation-preview/ConversationPreview";
import { useState, useRef, useEffect } from "react";
import classes from "~/css/classes.module.css";
import styles from "./ConversationsSidebar.module.css";
import type { UserConversationsPage } from "~/db/conversation.types";
import { useFetcher } from "react-router";
import { conversationsPageSize } from "~/db/pageSizes";
import { ConversationPreviewSkeleton } from "./ConversationsSidebarSkeleton";

interface ConversationsSidebarListProps {
    initialPage: UserConversationsPage;
    titleOrUsername: string;
    filter: string;
}

export default function ConversationsSidebarList({
    initialPage,
    titleOrUsername,
    filter,
}: ConversationsSidebarListProps) {
    const fetcher = useFetcher<typeof LoadMoreConversationsLoader>();
    const [conversations, setConversations] = useState(
        initialPage.conversations,
    );
    const [nextCursor, setNextCursor] = useState(initialPage.nextCursor);
    const [showScrollTop, setShowScrollTop] = useState(false);

    const conversationsContainerRef = useRef<HTMLUListElement>(null);
    const sentinelRef = useRef<HTMLDivElement>(null);

    // Append data when it arrives.
    useEffect(() => {
        if (!fetcher.data) return;

        setConversations((prev) => [...prev, ...fetcher.data!.conversations]);
        setNextCursor(fetcher.data!.nextCursor);
    }, [fetcher.data]);

    // Fetch more conversations when the sentinel is near sight.
    useEffect(() => {
        const sentinel = sentinelRef.current;
        if (!sentinel || nextCursor === null) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && fetcher.state === "idle") {
                    const params = new URLSearchParams({
                        cursor: String(nextCursor),
                    });

                    if (titleOrUsername) params.set("q", titleOrUsername);
                    if (filter) params.set("filter", filter);

                    fetcher.load(`/api/conversations?${params}`);
                }
            },
            {
                root: conversationsContainerRef.current,
                rootMargin: "300px",
            },
        );

        observer.observe(sentinel);

        return () => observer.disconnect();
    }, [nextCursor, fetcher.state, titleOrUsername, filter]);

    const isLoadinMoreConversations = fetcher.state === "loading";

    return (
        <div
            className={`
            ${styles.scrollWrapper}
            ${classes.flexColumn}
            `}
        >
            <ul
                ref={conversationsContainerRef}
                onScroll={(e) =>
                    setShowScrollTop(e.currentTarget.scrollTop > 300)
                }
                className={`
                ${styles.conversationsContainer}
                ${classes.flexColumn}
                `}
            >
                {conversations.map((conversation) => {
                    return (
                        <ConversationPreview
                            key={conversation.id}
                            conversation={conversation}
                        />
                    );
                })}
                {isLoadinMoreConversations &&
                    Array.from({ length: conversationsPageSize }).map(
                        (_, i) => <ConversationPreviewSkeleton key={i} />,
                    )}
                {nextCursor !== null && !isLoadinMoreConversations ? (
                    <div
                        ref={sentinelRef}
                        className={styles.sentinel}
                    ></div>
                ) : null}
            </ul>
            <ScrollTopButton
                showScrollTop={showScrollTop}
                containerRef={conversationsContainerRef}
            />
        </div>
    );
}
