import { userPageSize } from "~/db/user.pageSize";
import type { loader as LoadMoreUsers } from "~/routes/api.users/route";
import PillButton from "~/components/pill-button/PillButton";
import { Suspense, useState, useEffect, useRef } from "react";
import SendMessageForm from "./single-user/send-message-form/SendMessageForm";
import { useFetcher, Await } from "react-router";
import type { action } from "~/routes/users/Users";
import Popover from "~/components/popover/Popover";
import SingleUser from "./single-user/SingleUser";
import type { UsersPage } from "~/db/user.types";
import styles from "./Users.module.css";
import classes from "~/css/classes.module.css";
import useRootData from "~/hooks/useRootData";
import type { Friendship } from "../../../generated/prisma/client";
import { useFetcherToast } from "~/hooks/useFetcherToast";
import SingleUserSuspense from "./single-user/SingleUserSuspense";
import ScrollTopButton from "~/components/scroll-top-button/ScrollTopButton";

interface UsersListProps {
    friendshipsPromise: Promise<Friendship[] | null> | undefined;
    initialPage: UsersPage;
    filter: string;
    username: string;
}

export default function UsersList({
    friendshipsPromise,
    initialPage,
    filter,
    username,
}: UsersListProps) {
    const fetcher = useFetcher<typeof action>({ key: "users-page" });
    const usersFetcher = useFetcher<typeof LoadMoreUsers>();

    const [users, setUsers] = useState(initialPage.users);
    const [nextCursor, setNextCursor] = useState(initialPage.nextCursor);
    const [showScrollTop, setShowScrollTop] = useState(false);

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

    const rootData = useRootData();
    const loggedUser = rootData?.user;

    const currentIntent = fetcher.formData?.get("intent");
    const isHandlingFriendship = fetcher.state !== "idle" && currentIntent;

    const setToastData = useFetcherToast(fetcher);

    return (
        <div
            className={`
                ${styles.scrollWrapper}
                ${classes.flexColumn}
            `}
        >
            <ul
                ref={containerRef}
                className={`
                    ${styles.usersContainer}
                    ${classes.flexColumn}
                `}
                onScroll={(e) =>
                    setShowScrollTop(e.currentTarget.scrollTop > 300)
                }
            >
                {users.map((user, i) => {
                    if (!loggedUser) {
                        return (
                            <SingleUser
                                key={user.id}
                                isYou={false}
                                user={user}
                            />
                        );
                    }

                    const isYou = user.id === loggedUser.id;

                    const name = (
                        <span className={styles.name}>
                            {user.firstName} {user.lastName}
                        </span>
                    );

                    const isSendingFriendshipRequest =
                        isHandlingFriendship &&
                        currentIntent === "send-friendship-request" &&
                        Number(fetcher.formData?.get("userBId")) === user.id;

                    const isSendingMessageToThisUser =
                        fetcher.state !== "idle" &&
                        Number(fetcher.formData?.get("userBId")) === user.id;

                    const suspenseLoaderButton = (
                        <div
                            className={`
                            ${classes.suspenseBackgroundAnimation}
                            ${classes.roundDefaultButton}
                        `}
                        >
                            <span
                                className={`${classes.loaderIcon} material-symbols-rounded`}
                            >
                                abc
                            </span>
                        </div>
                    );

                    const friendshipErrorElement = (
                        <div className={styles.friendshipErrorElement}>
                            <p
                                className={`
                                ${styles.message}
                                ${classes.smallText}
                            `}
                            >
                                Can't load your friendship status with this
                                user.
                            </p>
                        </div>
                    );

                    const buttonLoader = (
                        <div
                            className={`
                            ${classes.roundDefaultButton}
                            ${classes.suspenseBackgroundAnimation}
                        `}
                        >
                            <span
                                className={`
                                material-symbols-rounded
                                ${classes.defaultIcon}
                            `}
                            >
                                progress_activity
                            </span>
                        </div>
                    );

                    return (
                        <SingleUser
                            key={user.id}
                            isYou={isYou}
                            user={user}
                        >
                            <div className={styles.buttonsSection}>
                                <Popover
                                    anchorButtonAriaLabel={`Send a message to ${user.username}`}
                                    anchorButtonTitle="Show message form"
                                    popoverTarget={`message-to-user-${i}`}
                                    anchorName={`--message-to-user-${i}`}
                                    anchorButtonClass={
                                        classes.roundDefaultButton
                                    }
                                    buttonContent={
                                        <span
                                            className={`
                                            material-symbols-rounded
                                            ${classes.defaultIcon}
                                            ${isSendingMessageToThisUser ? classes.spinIcon : ""}
                                        `}
                                        >
                                            {isSendingMessageToThisUser
                                                ? "progress_activity"
                                                : "comic_bubble"}
                                        </span>
                                    }
                                    altPopoverClass={styles.sendMessagePopover}
                                >
                                    <SendMessageForm
                                        altFetcher={fetcher}
                                        formAction="/send-message"
                                        userBId={user.id}
                                    />
                                </Popover>
                                <Suspense fallback={suspenseLoaderButton}>
                                    <Await
                                        resolve={friendshipsPromise}
                                        errorElement={friendshipErrorElement}
                                    >
                                        {(friendships) => {
                                            if (!friendships) return;

                                            // Find the friendship (if any) between the logged user and the user being rendered.
                                            const friendship = friendships.find(
                                                (f) => {
                                                    return (
                                                        (f.userAId ===
                                                            Number(
                                                                loggedUser.id,
                                                            ) &&
                                                            f.userBId ===
                                                                user.id) ||
                                                        (f.userAId ===
                                                            user.id &&
                                                            f.userBId ===
                                                                Number(
                                                                    loggedUser.id,
                                                                ))
                                                    );
                                                },
                                            );

                                            // If this user is already your friend.
                                            const alreadyFriends =
                                                friendship?.status ===
                                                "ACCEPTED";

                                            // If there's a pending friendship request and the logged user sent it.
                                            const waitingForUserBResponse =
                                                friendship?.status ===
                                                    "PENDING" &&
                                                friendship.userAId ===
                                                    loggedUser.id;

                                            // If the logged user has a pending friendship request from this user.
                                            const waitingForYourResponse =
                                                friendship?.status ===
                                                    "PENDING" &&
                                                friendship.userBId ===
                                                    loggedUser.id;

                                            const isCancelingFriendship =
                                                friendship &&
                                                isHandlingFriendship &&
                                                currentIntent ===
                                                    "cancel-friendship-request" &&
                                                Number(
                                                    fetcher.formData?.get(
                                                        "friendshipId",
                                                    ),
                                                ) === Number(friendship.id);

                                            const IsLoggedUserRespondingToRequest =
                                                friendship &&
                                                currentIntent &&
                                                currentIntent ===
                                                    "respond-friendship-request" &&
                                                Number(
                                                    fetcher.formData?.get(
                                                        "friendshipId",
                                                    ),
                                                ) === Number(friendship.id);

                                            return isSendingFriendshipRequest ? (
                                                <>{buttonLoader}</>
                                            ) : alreadyFriends ? (
                                                isCancelingFriendship ? (
                                                    <>{buttonLoader}</>
                                                ) : (
                                                    <Popover
                                                        altPopoverClass={
                                                            styles.friendshipPopover
                                                        }
                                                        anchorButtonAriaLabel={`Remove ${user.username} from your friends list.`}
                                                        anchorName={`--remove-friendship-with-${user.username}`}
                                                        popoverTarget={`remove-friendship-with-${user.username}`}
                                                        anchorButtonClass={
                                                            classes.roundDefaultButton
                                                        }
                                                        anchorButtonTitle="Remove this user from your friends list."
                                                        buttonContent={
                                                            <span
                                                                className={`${classes.defaultIcon} material-symbols-rounded`}
                                                            >
                                                                person_remove
                                                            </span>
                                                        }
                                                    >
                                                        <fetcher.Form
                                                            onSubmit={() =>
                                                                setToastData({
                                                                    failMessage:
                                                                        "Error while removing friend.",
                                                                    loadingMessage:
                                                                        "Removing from friends...",
                                                                    toastId:
                                                                        "remove-friend",
                                                                })
                                                            }
                                                            className={
                                                                styles.friendshipForm
                                                            }
                                                            method="post"
                                                        >
                                                            <input
                                                                type="hidden"
                                                                name="intent"
                                                                value="cancel-friendship-request"
                                                            />
                                                            <h3
                                                                className={
                                                                    styles.formTitle
                                                                }
                                                            >
                                                                Remove {name}{" "}
                                                                from your
                                                                friends list?
                                                            </h3>
                                                            <PillButton
                                                                altButtonClassName={
                                                                    styles.pillButton
                                                                }
                                                                buttonAriaLabel="Confirm friendship deletion."
                                                                buttonTitle="Confirm friendship deletion"
                                                                includeEmptySpace={
                                                                    true
                                                                }
                                                                includeIcon={
                                                                    false
                                                                }
                                                                type="submit"
                                                                buttonText="Confirm"
                                                                name="friendshipId"
                                                                value={
                                                                    friendship.id
                                                                }
                                                            />
                                                        </fetcher.Form>
                                                    </Popover>
                                                )
                                            ) : waitingForUserBResponse ? (
                                                isCancelingFriendship ? (
                                                    <>{buttonLoader}</>
                                                ) : (
                                                    <Popover
                                                        altPopoverClass={
                                                            styles.friendshipPopover
                                                        }
                                                        anchorButtonAriaLabel={`Cancel friendship request to ${user.username}`}
                                                        anchorName={`--cancel-friendship-request-with-${user.username}`}
                                                        popoverTarget={`cancel-friendship-request-${user.username}`}
                                                        anchorButtonClass={
                                                            classes.roundDefaultButton
                                                        }
                                                        buttonContent={
                                                            <span
                                                                className={`${classes.defaultIcon} material-symbols-rounded`}
                                                            >
                                                                person_cancel
                                                            </span>
                                                        }
                                                        anchorButtonTitle="Cancel friendship request"
                                                    >
                                                        <fetcher.Form
                                                            onSubmit={() =>
                                                                setToastData({
                                                                    loadingMessage:
                                                                        "Canceling request...",
                                                                    failMessage:
                                                                        "Error while canceling request.",
                                                                    toastId:
                                                                        "Cancel-request",
                                                                })
                                                            }
                                                            className={
                                                                styles.friendshipForm
                                                            }
                                                            method="delete"
                                                        >
                                                            <input
                                                                type="hidden"
                                                                name="intent"
                                                                value="cancel-friendship-request"
                                                            />
                                                            <input
                                                                type="hidden"
                                                                name="friendshipId"
                                                                value={
                                                                    friendship.id
                                                                }
                                                            />
                                                            <h3
                                                                className={
                                                                    styles.formTitle
                                                                }
                                                            >
                                                                Cancel your
                                                                friendship
                                                                request to{" "}
                                                                {name}?
                                                            </h3>
                                                            <PillButton
                                                                buttonAriaLabel="Confirm the cancelation of your friendship request"
                                                                altButtonClassName={
                                                                    styles.pillButton
                                                                }
                                                                buttonTitle="Confirm the cancelation of your friendship request"
                                                                includeEmptySpace={
                                                                    false
                                                                }
                                                                includeIcon={
                                                                    false
                                                                }
                                                                type="submit"
                                                                buttonText="Confirm"
                                                            />
                                                        </fetcher.Form>
                                                    </Popover>
                                                )
                                            ) : waitingForYourResponse ? (
                                                IsLoggedUserRespondingToRequest ? (
                                                    <>{buttonLoader}</>
                                                ) : (
                                                    <Popover
                                                        altPopoverClass={
                                                            styles.friendshipPopover
                                                        }
                                                        anchorButtonAriaLabel={`Response to friendship request from ${user.username}`}
                                                        anchorName={`--respond-friendship-request-${user.username}`}
                                                        popoverTarget={`respond-friendship-request-${user.username}`}
                                                        anchorButtonClass={
                                                            classes.roundDefaultButton
                                                        }
                                                        buttonContent={
                                                            <span
                                                                className={`${classes.defaultIcon} material-symbols-rounded`}
                                                            >
                                                                handshake
                                                            </span>
                                                        }
                                                        anchorButtonTitle="Respond friendship request"
                                                    >
                                                        <section
                                                            className={
                                                                styles.friendshipForm
                                                            }
                                                        >
                                                            <h3
                                                                className={
                                                                    styles.formTitle
                                                                }
                                                            >
                                                                {name} wants to
                                                                be your friend!
                                                            </h3>
                                                            <fetcher.Form
                                                                onSubmit={() => {
                                                                    setToastData(
                                                                        {
                                                                            loadingMessage:
                                                                                "Responding request...",
                                                                            failMessage:
                                                                                "Error while responding request.",
                                                                            toastId:
                                                                                "respond-request",
                                                                        },
                                                                    );
                                                                }}
                                                                className={
                                                                    styles.responseButtonsContainer
                                                                }
                                                                method="post"
                                                            >
                                                                <input
                                                                    type="hidden"
                                                                    name="intent"
                                                                    value="respond-friendship-request"
                                                                />
                                                                <input
                                                                    type="hidden"
                                                                    name="friendshipId"
                                                                    value={
                                                                        friendship.id
                                                                    }
                                                                />
                                                                <PillButton
                                                                    buttonAriaLabel="Accept friendship request"
                                                                    buttonTitle="Accept friendship request"
                                                                    includeEmptySpace={
                                                                        true
                                                                    }
                                                                    includeIcon={
                                                                        true
                                                                    }
                                                                    icon="person_check"
                                                                    type="submit"
                                                                    name="response"
                                                                    value="accept"
                                                                    buttonText="Accept"
                                                                />
                                                                <PillButton
                                                                    altButtonClassName={
                                                                        styles.rejectButton
                                                                    }
                                                                    buttonAriaLabel="Reject friendship request"
                                                                    buttonTitle="Reject friendship request"
                                                                    includeEmptySpace={
                                                                        true
                                                                    }
                                                                    includeIcon={
                                                                        true
                                                                    }
                                                                    icon="person_cancel"
                                                                    type="submit"
                                                                    name="response"
                                                                    value="reject"
                                                                    buttonText="Reject"
                                                                />
                                                            </fetcher.Form>
                                                        </section>
                                                    </Popover>
                                                )
                                            ) : (
                                                <fetcher.Form
                                                    onSubmit={() =>
                                                        setToastData({
                                                            failMessage:
                                                                "Error while sending request.",
                                                            loadingMessage:
                                                                "Sending request...",
                                                            toastId:
                                                                "send-request",
                                                        })
                                                    }
                                                    method="post"
                                                >
                                                    <input
                                                        type="hidden"
                                                        name="intent"
                                                        value="send-friendship-request"
                                                    />
                                                    <input
                                                        type="hidden"
                                                        name="userBId"
                                                        value={user.id}
                                                    />
                                                    <button
                                                        title="Send a friendship request to this user."
                                                        type="submit"
                                                        aria-label="Send friendship request"
                                                        className={
                                                            classes.roundDefaultButton
                                                        }
                                                    >
                                                        <span
                                                            className={`${classes.defaultIcon} material-symbols-rounded`}
                                                        >
                                                            person_add
                                                        </span>
                                                    </button>
                                                </fetcher.Form>
                                            );
                                        }}
                                    </Await>
                                </Suspense>
                            </div>
                        </SingleUser>
                    );
                })}
                {isLoadingMoreUsers &&
                    Array.from({ length: userPageSize }).map((_, i) => {
                        return <SingleUserSuspense key={i} />;
                    })}
                {nextCursor !== null && !isLoadingMoreUsers ? (
                    <div
                        ref={sentinelRef}
                        className={styles.sentinel}
                    ></div>
                ) : null}
            </ul>
            <ScrollTopButton
                showScrollTop={showScrollTop}
                containerRef={containerRef}
            />
        </div>
    );
}
