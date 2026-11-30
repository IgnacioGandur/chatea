import type { GroupConversation } from "~/db/groups.types";
import type { loader as ApiGroups } from "~/routes/api.groups/route";
import type { GroupsPage } from "../../db/groups.types.ts";

import { useState, useRef, useEffect } from "react";
import styles from "./Groups.module.css";
import { useFetcher } from "react-router";
import useRootData from "~/hooks/useRootData";
import SuspenseGroup from "./SuspenseGroup";
import { groupsPageSize } from "~/db/pageSizes";
import ScrollContainer from "~/components/scroll-container/ScrollContainer";
import SingleGroup from "./SingleGroup.js";

interface GroupsGridProps {
    initialPage: GroupsPage;
    searchTitle?: string;
    filter?: string;
}

export default function GroupsGrid({
    initialPage,
    searchTitle,
    filter,
}: GroupsGridProps) {
    const fetcher = useFetcher<typeof ApiGroups>();

    const [groups, setGroups] = useState(initialPage.groups);
    const [nextCursor, setNextCursor] = useState(initialPage.nextCursor);

    const containerRef = useRef<HTMLDivElement>(null);
    const sentinelRef = useRef<HTMLDivElement>(null);

    const rootData = useRootData();
    const user = rootData?.user;

    function updateGroupAfterLeave(updatedGroup: GroupConversation) {
        setGroups((prev) =>
            prev.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)),
        );
    }

    // When the data of more groups arrives, attach it to the groups array.
    useEffect(() => {
        if (!fetcher.data) return;

        setGroups((prev) => [...prev, ...fetcher.data!.groups]);

        setNextCursor(fetcher.data!.nextCursor);
    }, [fetcher.data]);

    // When the sentinel scrolls into view, request more groups.
    useEffect(() => {
        const sentinel = sentinelRef.current;

        if (!sentinel || nextCursor === null) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && fetcher.state === "idle") {
                    const params = new URLSearchParams({
                        cursor: String(nextCursor),
                    });

                    if (searchTitle) params.set("title", searchTitle);
                    if (filter) params.set("filter", filter);

                    fetcher.load(`/api/groups?${params}`);
                }
            },
            {
                root: containerRef.current,
                rootMargin: "300px",
            },
        );

        observer.observe(sentinel);

        return () => observer.disconnect();
    }, [nextCursor, fetcher.state, searchTitle, filter]);

    const isLoadingMoreGroups = fetcher.state === "loading";

    return (
        <ScrollContainer elementContainerClassName={styles.groupsContainer}>
            {groups.map((group) => {
                return (
                    <SingleGroup
                        updateGroupAfterLeave={updateGroupAfterLeave}
                        key={group.id}
                        group={group}
                        loggedUserId={user!.id}
                    />
                );
            })}
            {isLoadingMoreGroups
                ? Array.from({ length: groupsPageSize }).map((_, i) => {
                      return <SuspenseGroup key={i} />;
                  })
                : null}
            {nextCursor !== null && !isLoadingMoreGroups ? (
                <div ref={sentinelRef} className={styles.sentinel}></div>
            ) : null}
        </ScrollContainer>
    );
}
