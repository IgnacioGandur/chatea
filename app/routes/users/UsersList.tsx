import { UserProfilePreviewSkeleton } from "~/components/user-profile-preview/UserProfilePreviewSkeleton";
import UserProfilePreview from "~/components/user-profile-preview/UserProfilePreview";
import { usersPageSize } from "~/db/pageSizes";
import type { loader as LoadMoreUsers } from "~/routes/api.users/route";
import { useState, useEffect, useRef } from "react";
import { useFetcher } from "react-router";
import type { UsersPage } from "~/db/user.types";
import styles from "./Users.module.css";
import ScrollContainer from "~/components/scroll-container/ScrollContainer";

interface UsersListProps {
    initialPage: UsersPage;
    filter: string;
    username: string;
}

export default function UsersList({
    initialPage,
    filter,
    username,
}: UsersListProps) {
    const usersFetcher = useFetcher<typeof LoadMoreUsers>();

    const [users, setUsers] = useState(initialPage.users);
    const [nextCursor, setNextCursor] = useState(initialPage.nextCursor);

    const containerRef = useRef<HTMLUListElement>(null);
    const sentinelRef = useRef<HTMLDivElement>(null);

    // Update state when the usersFetcher's data arrives.
    useEffect(() => {
        if (!usersFetcher.data) return;

        setUsers((prev) => [...prev, ...usersFetcher.data!.users]);
        setNextCursor(usersFetcher.data!.nextCursor);
    }, [usersFetcher.data]);

    // Query more users when the sentinel is triggered.
    useEffect(() => {
        const sentinel = sentinelRef.current;

        if (!sentinel || nextCursor === null) return;

        // Use an observer on the sentinel element to trigger a query.
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && usersFetcher.state === "idle") {
                    const params = new URLSearchParams({
                        cursor: String(nextCursor),
                    });

                    if (username) params.set("username", username);
                    if (filter) params.set("filter", filter);

                    usersFetcher.load(`/api/users?${params}`);
                }
            },
            {
                root: containerRef.current,
                rootMargin: "300px",
            },
        );

        observer.observe(sentinel);

        return () => observer.disconnect();
    }, [nextCursor, usersFetcher.state, username, filter]);

    const isLoadingMoreUsers = usersFetcher.state === "loading";

    return (
        <ScrollContainer elementContainerClassName={styles.usersContainer}>
            {users.map((user) => (
                <UserProfilePreview
                    key={user.id}
                    user={user}
                    date={{ text: "Joined on", date: user.joinedOn }}
                />
            ))}
            {isLoadingMoreUsers &&
                Array.from({ length: usersPageSize }).map((_, i) => {
                    return <UserProfilePreviewSkeleton key={i} />;
                })}
            {nextCursor !== null && !isLoadingMoreUsers ? (
                <div ref={sentinelRef} className={styles.sentinel}></div>
            ) : null}
        </ScrollContainer>
    );
}
