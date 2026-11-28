import type { loader as ApiGroups } from "~/routes/api.groups/route";
import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import { format } from "date-fns";
import type { GroupsPage } from "../../db/groups.types.ts";

import { useState, useRef, useEffect } from "react";
import PillButton from "~/components/pill-button/PillButton";
import { useFetcherToast } from "~/hooks/useFetcherToast";
import Popover from "~/components/popover/Popover";
import classes from "~/css/classes.module.css";
import RoundInfoTooltip from "~/components/round-info-tooltip/RoundInfoTooltip";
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

    const setToastData = useFetcherToast(fetcher);

    const rootData = useRootData();
    const user = rootData?.user;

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
                        key={group.id}
                        group={group}
                        loggedUserId={user!.id}
                    />
                );

                const isYourGroup = user?.id === group.ownerId;

                const isParticipant = group.participants.find((participant) => {
                    return (
                        participant.userId === user?.id &&
                        participant.role !== "OWNER"
                    );
                });

                const currentIntent = fetcher.formData?.get("intent") as
                    | "join-group"
                    | "leave-group";

                const isIdle = fetcher.state === "idle";

                const currentGroupId = Number(
                    fetcher.formData?.get("conversationId"),
                );

                // If the user is current joining or leaving this group.
                const isInteractingWithThisGroup =
                    !isIdle &&
                    (currentIntent === "join-group" ||
                        (currentIntent === "leave-group" &&
                            currentGroupId === group.id));

                const groupOwner = group.owner!;

                const groupOwnerName = `${groupOwner.firstName} ${groupOwner.lastName}`;

                const displayedParticipants =
                    group.participants.length > 10
                        ? group.participants.slice(0, 9)
                        : group.participants;

                const hasMoreParticipants = group.participants.length > 10;

                return (
                    <article
                        key={group.id}
                        // className={`${styles.group} ${classes.flexColumn}`}
                        className={styles.group}
                    >
                        {isYourGroup ? (
                            <RoundInfoTooltip
                                className={styles.yourGroup}
                                icon="crown"
                                tooltipMessage="Your group"
                            />
                        ) : null}
                        {isYourGroup ? null : isInteractingWithThisGroup ? (
                            <div
                                className={`
                                ${classes.roundDefaultButton}
                                ${styles.loadingButton}
                                `}
                            >
                                <GoogleIcon
                                    icon="progress_activity"
                                    className={`
                                    ${styles.icon}
                                    ${classes.spinIcon}
                                    `}
                                />
                            </div>
                        ) : isParticipant ? (
                            <Popover
                                buttonContent={
                                    <GoogleIcon
                                        icon="waving_hand"
                                        className={classes.defaultIcon}
                                    />
                                }
                                popoverContainerClass={styles.leaveGroupButton}
                                anchorButtonClass={classes.roundDefaultButton}
                                anchorButtonAriaLabel={`Leave group: "${group.title}".`}
                                anchorButtonTitle="Leave group"
                                altPopoverClass={styles.leaveGroupPopover}
                            >
                                <fetcher.Form
                                    onSubmit={() =>
                                        setToastData({
                                            loadingMessage: "Leaving group...",
                                            failMessage:
                                                "Error while leaving group.",
                                            toastId: "leave-group",
                                        })
                                    }
                                    className={`
                                    ${styles.leaveGroupForm}
                                    ${classes.flexColumn}
                                    ${classes.floatingForm}
                                    `}
                                    method="post"
                                >
                                    <input
                                        type="hidden"
                                        name="intent"
                                        value="leave-group"
                                    />
                                    <h2 className={classes.titleSmall}>
                                        Are you sure you want to leave this
                                        group?
                                    </h2>
                                    <div className={classes.separator}></div>
                                    <PillButton
                                        buttonAriaLabel={`Confirm leaving ${group.title}.`}
                                        buttonText="Confirm"
                                        buttonTitle="Confirm leaving group"
                                        includeEmptySpace
                                        includeIcon
                                        type="submit"
                                        name="conversationId"
                                        icon="check"
                                        value={group.id}
                                    />
                                </fetcher.Form>
                            </Popover>
                        ) : (
                            <Popover
                                buttonContent={
                                    <GoogleIcon
                                        icon="meeting_room"
                                        className={classes.defaultIcon}
                                    />
                                }
                                popoverContainerClass={styles.joinGroupButton}
                                anchorButtonClass={classes.roundDefaultButton}
                                anchorButtonAriaLabel={`Join group: "${group.title}".`}
                                anchorButtonTitle="Join group"
                                altPopoverClass={styles.joinGroupPopover}
                            >
                                <fetcher.Form
                                    method="post"
                                    onSubmit={() =>
                                        setToastData({
                                            loadingMessage: "Joining group...",
                                            failMessage:
                                                "Error while joining group.",
                                            toastId: "join-group",
                                        })
                                    }
                                    className={`
                                    ${styles.joinGroupForm}
                                    ${classes.flexColumn}
                                    ${classes.floatingForm}
                                    `}
                                >
                                    <input
                                        type="hidden"
                                        name="intent"
                                        value="join-group"
                                    />
                                    <h2 className={`${classes.titleSmall}`}>
                                        Confirm joining group
                                    </h2>
                                    <div className={classes.separator}></div>
                                    <PillButton
                                        buttonAriaLabel={`Confirm joining ${group.title}.`}
                                        buttonText="Confirm"
                                        buttonTitle="Confirm joining group"
                                        includeEmptySpace
                                        includeIcon
                                        type="submit"
                                        name="conversationId"
                                        icon="check"
                                        value={group.id}
                                    />
                                </fetcher.Form>
                            </Popover>
                        )}
                        <img
                            src={group.profilePicture ?? undefined}
                            alt={group.title ?? "Group profile"}
                            className={`
                            ${styles.ppf}
                            ${classes.profilePictureRound}
                            ${classes.pictureBig}
                            `}
                        />
                        <h2 className={styles.groupTitle}>{group.title}</h2>
                        <p
                            className={`
                            ${classes.smallText}
                            ${styles.description}
                            `}
                        >
                            {group.description}
                        </p>
                        <div
                            className={`
                            ${styles.participants}
                            ${classes.flexColumn}
                            `}
                        >
                            <div
                                className={`
                                ${styles.headerText}
                                ${classes.flexRowStartCenter}
                                `}
                            >
                                <GoogleIcon
                                    icon="person_raised_hand"
                                    className={styles.icon}
                                />
                                <span className={styles.text}>
                                    {group._count.participants}{" "}
                                    {group._count.participants === 1
                                        ? "Participant"
                                        : "Participants"}
                                </span>
                            </div>
                            <ul className={styles.participantsContainer}>
                                {displayedParticipants.map((participant) => {
                                    const name = `${participant.user.firstName} ${participant.user.lastName}`;

                                    return (
                                        <li
                                            key={participant.userId}
                                            className={styles.participant}
                                        >
                                            <img
                                                className={`
                                                ${styles.participantPpf}
                                                ${classes.profilePictureRound}
                                                ${classes.pictureSmall}
                                                `}
                                                src={
                                                    participant.user
                                                        .profilePictureUrl
                                                }
                                                alt={name}
                                            />
                                        </li>
                                    );
                                })}
                                {hasMoreParticipants && (
                                    <div
                                        className={`
                                            ${classes.pictureSmall}
                                            ${classes.profilePictureRound}
                                            ${styles.moreParticipants}
                                            ${styles.participant}
                                            ${classes.flexRowCenter}
                                            `}
                                    >
                                        <GoogleIcon
                                            icon="add"
                                            className={styles.icon}
                                        />
                                    </div>
                                )}
                            </ul>
                        </div>
                        <div
                            className={`
                            ${styles.groupOwner}
                            ${classes.flexColumn}
                            `}
                        >
                            <div
                                className={`
                                ${styles.headerText}
                                ${classes.flexRowStartCenter}
                                `}
                            >
                                <GoogleIcon
                                    icon="crown"
                                    className={styles.icon}
                                />
                                <span className={styles.text}>Group Owner</span>
                            </div>
                            <div className={styles.ownerInfo}>
                                <img
                                    src={groupOwner.profilePictureUrl}
                                    alt={groupOwnerName}
                                    className={`
                                    ${styles.ppf}
                                    ${classes.profilePictureRound}
                                    ${classes.correctImage}
                                    ${classes.pictureMedium}
                                    `}
                                />
                                <h3 className={styles.name}>
                                    {groupOwnerName}
                                </h3>
                                <span className={styles.username}>
                                    @{groupOwner.username}
                                </span>
                            </div>
                        </div>
                        <p
                            className={`
                            ${styles.creationDate}
                            ${classes.textSmallSecondary}
                            `}
                        >
                            Created{" "}
                            {format(
                                group.createdAt,
                                "MMMM do, yyyy 'at' hh:mm aa",
                            )}
                        </p>
                    </article>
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
