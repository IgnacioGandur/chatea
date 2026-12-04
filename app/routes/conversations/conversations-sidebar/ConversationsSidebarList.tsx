import type { loader as LoadMoreConversationsLoader } from "~/routes/api.conversations/route";
import ScrollContainer from "~/components/scroll-container/ScrollContainer";
import ConversationPreview from "./conversation-preview/ConversationPreview";
import { useState, useRef, useEffect } from "react";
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

    const conversationsContainerRef = useRef<HTMLUListElement>(null);
    const sentinelRef = useRef<HTMLDivElement>(null);

    // Append data when it arrives.
    useEffect(() => {
        if (!fetcher.data) return;
        // setConversations((prev) => [...prev, ...fetcher.data!.conversations]);
        // setNextCursor(fetcher.data!.nextCursor);

        const { conversations: incoming, nextCursor: incomingCursor } =
            fetcher.data;

        setConversations((prev) => {
            const seen = new Set(prev.map((c) => c.id));
            const fresh = incoming.filter((c) => !seen.has(c.id));
            return fresh.length > 0 ? [...prev, ...fresh] : prev;
        });

        setNextCursor(incomingCursor);
    }, [fetcher.data]);
    // -----------------------------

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
    // --------------------------------------------------------

    const isLoadingMoreConversations = fetcher.state === "loading";

    return (
        <ScrollContainer
            elementContainerClassName={styles.conversationsContainer}
        >
            {conversations.map((conversation) => {
                return (
                    <ConversationPreview
                        key={conversation.id}
                        conversation={conversation}
                    />
                );
            })}
            {isLoadingMoreConversations &&
                Array.from({ length: conversationsPageSize }).map((_, i) => (
                    <ConversationPreviewSkeleton key={i} />
                ))}
            {nextCursor !== null && !isLoadingMoreConversations ? (
                <div ref={sentinelRef} className={styles.sentinel}></div>
            ) : null}
        </ScrollContainer>
    );
}
