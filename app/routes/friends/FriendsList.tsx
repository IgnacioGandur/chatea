import UserProfilePreview from "~/components/user-profile-preview/UserProfilePreview";
import { UserProfilePreviewSkeleton } from "~/components/user-profile-preview/UserProfilePreviewSkeleton";
import { friendsPageSize } from "~/db/pageSizes";
import type { loader as LoadMoreFriendships } from "~/routes/api.friends/route";
import { useFetcher } from "react-router";
import { useState, useRef, useEffect } from "react";
import styles from "./Friends.module.css";
import type { FriendshipPage } from "~/db/friendship.types";
import useRootData from "~/hooks/useRootData";
import ScrollContainer from "~/components/scroll-container/ScrollContainer";

interface FriendsListProps {
    initialPage: Omit<FriendshipPage, "_count">;
    usernameFilter: string;
    dateFilter: string;
}

export default function FriendsList({
    initialPage,
    usernameFilter,
    dateFilter,
}: FriendsListProps) {
    const rootData = useRootData();

    const friendshipsFetcher = useFetcher<typeof LoadMoreFriendships>();

    const [friendships, setFriendships] = useState(initialPage.friendships);
    const [nextCursor, setNextCursor] = useState(initialPage.nextCursor);

    const friendshipsContainerRef = useRef<HTMLUListElement>(null);
    const sentinelRef = useRef<HTMLDivElement>(null);

    // Update the data when it arrives from fetching.
    useEffect(() => {
        if (!friendshipsFetcher.data) return;

        setFriendships((prev) => [
            ...prev,
            ...friendshipsFetcher.data!.friendships,
        ]);

        setNextCursor(friendshipsFetcher.data!.nextCursor);
    }, [friendshipsFetcher.data]);

    // Fetch more conversations when the sentinel scrolls into view.
    useEffect(() => {
        const sentinel = sentinelRef.current;

        if (!sentinel || nextCursor === null) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                // When the sentinel is going to be on screen and fetcher
                // is not fetching anything, load more friendships..
                if (
                    entry.isIntersecting &&
                    friendshipsFetcher.state === "idle"
                ) {
                    // Build the params for the fetching starting with the
                    // cursor...
                    const params = new URLSearchParams({
                        cursor: String(nextCursor),
                    });

                    // If the user is filtering by older/newer of searching
                    // by username, add it to the params.
                    if (usernameFilter) params.set("username", usernameFilter);
                    if (dateFilter) params.set("filter", dateFilter);

                    // Fetch with the params in the url.
                    friendshipsFetcher.load(`/api/friends?${params}`);
                }
            },
            {
                root: friendshipsContainerRef.current,
                rootMargin: "300px",
            },
        );

        observer.observe(sentinel);

        return () => observer.disconnect();
    }, [nextCursor, friendshipsFetcher.state, usernameFilter, dateFilter]);

    const isLoadingMoreFriendships = friendshipsFetcher.state === "loading";

    return (
        <ScrollContainer>
            {friendships.map((friendship) => {
                const friendUser =
                    friendship.userBId === rootData?.user?.id
                        ? friendship.userA
                        : friendship.userB;
                return (
                    <UserProfilePreview
                        key={friendUser.id}
                        user={friendUser}
                        date={{text:"Friends since ", date:friendship.createdAt}}
                    />
                );
            })}
            {isLoadingMoreFriendships &&
                Array.from({ length: friendsPageSize }).map((_, i) => {
                    return <UserProfilePreviewSkeleton key={i} />;
                })}
            {nextCursor !== null && !isLoadingMoreFriendships ? (
                <div ref={sentinelRef} className={styles.sentinel}></div>
            ) : null}
        </ScrollContainer>
    );
}
