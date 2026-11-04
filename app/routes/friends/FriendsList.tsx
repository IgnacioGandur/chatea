import classes from "~/css/classes.module.css";
import { friendshipsPageSize } from "~/db/friendship.pagesize";
import type { loader as LoadMoreFriendships } from "~/routes/api.friends/route";
import PillButton from "~/components/pill-button/PillButton";
import { useFetcher } from "react-router";
import SendMessageForm from "../users/single-user/send-message-form/SendMessageForm";
import Popover from "~/components/popover/Popover";
import SingleUser from "../users/single-user/SingleUser";
import { useState, useRef, useEffect } from "react";
import styles from "./Friends.module.css";
import type { FriendshipPage } from "~/db/friendship.types";
import useRootData from "~/hooks/useRootData";
import SingleUserSuspense from "../users/single-user/SingleUserSuspense";
import ScrollTopButton from "~/components/scroll-top-button/ScrollTopButton";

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
    const loggedUserId = rootData!.user!.id;

    const fetcher = useFetcher();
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
                rootMargin: "500px",
            },
        );

        observer.observe(sentinel);

        return () => observer.disconnect();
    }, [nextCursor, friendshipsFetcher.state, usernameFilter, dateFilter]);

    // function loadMoreFriends() {
    //     const params = new URLSearchParams({ cursor: String(nextCursor) });
    //
    //     if (usernameFilter) params.set("username", usernameFilter);
    //     if (dateFilter) params.set("filter", dateFilter);
    //
    //     friendshipsFetcher.load(`/api/friends?${params}`);
    // }

    const isLoadingMoreFriendships = friendshipsFetcher.state === "loading";

    const [showScrollTop, setShowScrollTop] = useState(false);

    return (
        <div
            className={`
                ${styles.scrollWrapper}
                ${classes.flexColumn}
            `}
        >
            <ul
                ref={friendshipsContainerRef}
                className={`
                    ${styles.friendsContainer}
                    ${classes.flexColumn}
                `}
                onScroll={(e) =>
                    setShowScrollTop(e.currentTarget.scrollTop > 300)
                }
            >
                {friendships.map((friendship, i) => {
                    const user =
                        friendship.userAId === Number(loggedUserId)
                            ? friendship.userB
                            : friendship.userA;

                    const name = `${user.firstName} ${user.lastName}`;

                    return (
                        <SingleUser
                            isYou={false}
                            user={user}
                            key={friendship.id}
                            altClassName={styles.friend}
                        >
                            <div className={styles.buttons}>
                                <Popover
                                    anchorButtonAriaLabel={`Send a message to ${user.username}`}
                                    anchorButtonTitle="Show message form"
                                    popoverTarget={`message-to-user-${i}`}
                                    anchorName={`--message-to-user-${i}`}
                                    anchorButtonClass={styles.button}
                                    buttonContent={
                                        <span
                                            className={`material-symbols-rounded ${styles.icon}`}
                                        >
                                            comic_bubble
                                        </span>
                                    }
                                    altPopoverClass={styles.sendMessagePopover}
                                >
                                    <SendMessageForm
                                        formAction="/send-message"
                                        userBId={user.id}
                                    />
                                </Popover>
                                <Popover
                                    altPopoverClass={styles.friendshipPopover}
                                    anchorButtonAriaLabel={`Remove ${user.username} from your friends list.`}
                                    anchorName={`--remove-friendship-with-${user.username}`}
                                    popoverTarget={`remove-friendship-with-${user.username}`}
                                    anchorButtonClass={styles.button}
                                    anchorButtonTitle={`Remove ${name} from your friends list.`}
                                    buttonContent={
                                        <span
                                            className={`${styles.icon} material-symbols-rounded`}
                                        >
                                            person_remove
                                        </span>
                                    }
                                >
                                    <fetcher.Form
                                        className={styles.friendshipForm}
                                        method="post"
                                    >
                                        <h3 className={styles.formTitle}>
                                            Remove {name} from your friends
                                            list?
                                        </h3>
                                        <PillButton
                                            altButtonClassName={
                                                styles.pillButton
                                            }
                                            buttonAriaLabel="Confirm friendship deletion."
                                            buttonTitle="Confirm friendship deletion"
                                            includeEmptySpace={true}
                                            includeIcon={false}
                                            type="submit"
                                            buttonText="Confirm"
                                            name="friendshipId"
                                            value={friendship.id}
                                        />
                                    </fetcher.Form>
                                </Popover>
                            </div>
                        </SingleUser>
                    );
                })}
                {isLoadingMoreFriendships &&
                    Array.from({ length: friendshipsPageSize }).map((_, i) => {
                        return <SingleUserSuspense key={i} />;
                    })}
                {nextCursor !== null && !isLoadingMoreFriendships ? (
                    <div
                        ref={sentinelRef}
                        className={styles.sentinel}
                    ></div>
                ) : null}
            </ul>
            <ScrollTopButton
                containerRef={friendshipsContainerRef}
                showScrollTop={showScrollTop}
            />
        </div>
    );
}
