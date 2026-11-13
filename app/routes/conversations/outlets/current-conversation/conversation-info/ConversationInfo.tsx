import ParticipantsList from "./ParticipantsList";
import type { action as currentConversationAction } from "~/routes/conversations/outlets/current-conversation/CurrentConversation";
import { useEffect } from "react";
import type { loader as apiFriendshipsLoader } from "~/routes/api.friendships/route";
import { useFetcher } from "react-router";
import { format } from "date-fns";
import type { GetCurrentConversation } from "~/db/conversation.types";
import styles from "./ConversationInfo.module.css";
import classes from "~/css/classes.module.css";
import PageHeader from "~/components/page-header/PageHeader";
import useRootData from "~/hooks/useRootData";
import DialogBox from "~/components/dialog-box/DialogBox";

interface ConversationInfoProps {
    closeInfo: () => void;
    className?: string;
    conversation: NonNullable<GetCurrentConversation>["conversation"];
}

export default function ConversationInfo({
    closeInfo,
    className,
    conversation,
}: ConversationInfoProps) {
    const loadFetcher = useFetcher<typeof apiFriendshipsLoader>();
    const actionFetcher = useFetcher<typeof currentConversationAction>();
    const rootData = useRootData();
    const loggedUser = rootData?.user;

    if (!loggedUser) return;

    const isGroup = conversation.isGroup;
    const participants = conversation.participants;
    const visibleParticipants = participants.slice(0, 11);

    const userB =
        !isGroup && participants.find((p) => p.userId !== loggedUser.id)?.user;

    const userBName = userB && `${userB.firstName} ${userB.lastName}`;

    // const userBIsLoggedUserFriend =

    const title = isGroup ? conversation.title : userB && userBName;

    const ppfSrc = isGroup
        ? conversation.profilePicture
        : userB
          ? userB.profilePictureUrl
          : "";

    const username = !isGroup && userB && userB.username;

    const creationDate = format(conversation.createdAt, "dd/mm/yyyy");

    const description = isGroup && conversation.description;

    const messagesCount = conversation.messages.length;

    const loggedUserMessagesCount = conversation.messages.filter(
        (m) => m.senderId === loggedUser.id,
    ).length;

    const owner = isGroup
        ? participants.find((p) => p.role === "OWNER")?.user
        : null;

    const loggedUserIsGroupOwner = isGroup && owner?.id === loggedUser.id;

    const ppfHtml = (
        <img
            src={ppfSrc ?? ""}
            alt={`${isGroup ? "Group" : "User"} avatar`}
            className={`
            ${styles.ppf}
            ${classes.profilePictureRound}
            ${classes.pictureMedium}
            ${classes.correctImage}
            `}
        />
    );

    const titleHtml = <h3 className={styles.title}>{title}</h3>;

    const groupOwnerHtml = (
        <article
            className={`
            ${styles.owner}
            ${classes.flexColumn}
            `}
        >
            <div
                className={`
                ${styles.header}
                ${classes.flexRowStartCenter}
                `}
            >
                <span
                    className={`
                    material-symbols-rounded
                    ${styles.icon}
                    `}
                >
                    crown
                </span>
                <h4 className={styles.headerText}>group owner</h4>
            </div>
            <div className={styles.ownerInfo}>
                <img
                    src={owner?.profilePictureUrl ?? ""}
                    alt="Group owner's avatar"
                    className={`
                    ${styles.ownerPpf}
                    ${classes.correctImage}
                    ${classes.pictureMedium}
                    ${classes.profilePictureRound}
                    `}
                />
                <p className={styles.ownerName}>
                    {owner?.firstName} {owner?.lastName}
                </p>
                <span className={styles.ownerUsername}>@{owner?.username}</span>
            </div>
        </article>
    );

    const totalMessagesCountHtml = (
        <p className={styles.count}>{messagesCount} total messages</p>
    );
    const loggedUserMessagesCountHtml = (
        <p className={styles.count}>
            {loggedUserMessagesCount} messages from you
        </p>
    );

    const creationDateCountHtml = (
        <p className={styles.count}>Conversation started on {creationDate}</p>
    );

    const friendshipStatus = loadFetcher.data && loadFetcher.data.status;
    const isLoadingFriendshipStatus = loadFetcher.state === "loading";

    useEffect(() => {
        if (isGroup || !userB) return;

        const params = new URLSearchParams({
            userAId: String(loggedUser.id),
            userBId: String(userB.id),
        });

        loadFetcher.load(`/api/friendships?${params}`);
    }, [isGroup, userB]);

    const countsContainerHtml = (
        <div
            className={`
                            ${styles.countsContainer}
                            ${classes.flexRowStartCenter}
                            `}
        >
            {totalMessagesCountHtml}
            {loggedUserMessagesCountHtml}
            {creationDateCountHtml}
        </div>
    );

    return (
        <section
            className={`
            ${styles.conversationInfo}
            ${className ?? ""}
            `}
        >
            <PageHeader
                className={classes.flexRowAlignCenterJustifyBetween}
                icon={isGroup ? "groups_3" : "domino_mask"}
                title={isGroup ? "Group Conversation" : "Private Conversation"}
            >
                <button
                    className={`
                    ${styles.closeInfoButton}
                    ${classes.flexRowStartCenter}
                    ${classes.outline1}
                    `}
                    onClick={closeInfo}
                >
                    <span
                        className={`
                        material-symbols-rounded
                        ${styles.icon}
                        `}
                    >
                        expand_circle_down
                    </span>
                    <span className={styles.text}>Close details</span>
                </button>
            </PageHeader>
            {isGroup ? (
                <div
                    className={`
                    ${styles.wrapper}
                    ${classes.flexRow}
                    `}
                >
                    <div className={styles.groupLayout}>
                        {ppfHtml}
                        {titleHtml}
                        {isGroup ? (
                            <p className={styles.description}>{description}</p>
                        ) : null}
                        {countsContainerHtml}
                        <DialogBox
                            headerText={`${participants.length} Participants in this group`}
                            openModalButtonTitle="Show participants list"
                            buttonContent={
                                <section
                                    className={`
                                    ${styles.participants}
                                    ${classes.flexColumn}
                                    `}
                                >
                                    <h4>Participants</h4>
                                    <div
                                        className={`
                                        ${styles.participantsContainer}
                                        ${classes.flexRowStartCenter}
                                        `}
                                    >
                                        {visibleParticipants.map((p) => {
                                            const participantPpf =
                                                p.user.profilePictureUrl;
                                            const participantName = `${p.user.firstName} ${p.user.lastName}`;

                                            return (
                                                <li
                                                    key={p.userId}
                                                    className={`
                                                    ${styles.participant}
                                                    ${classes.gridCenter}
                                                    `}
                                                >
                                                    <img
                                                        src={participantPpf}
                                                        alt={`${participantName} avatar`}
                                                        className={`
                                                        ${styles.ppf}
                                                        ${classes.pictureSmall}
                                                        ${classes.correctImage}
                                                        ${classes.profilePictureRound}
                                                        `}
                                                    />
                                                </li>
                                            );
                                        })}
                                        {participants.length >
                                        visibleParticipants.length ? (
                                            <li
                                                className={`
                                                ${styles.participant}
                                                ${styles.moreParticipants}
                                                ${classes.gridCenter}
                                                `}
                                            >
                                                <div
                                                    className={`
                                                    ${styles.ppf}
                                                    ${classes.pictureSmall}
                                                    ${classes.correctImage}
                                                    ${classes.profilePictureRound}
                                                    ${classes.gridCenter}
                                                    `}
                                                >
                                                    <span
                                                        className={styles.count}
                                                    >
                                                        {
                                                            visibleParticipants.length
                                                        }
                                                        +
                                                    </span>
                                                </div>
                                            </li>
                                        ) : null}
                                    </div>
                                </section>
                            }
                        >
                            <ParticipantsList participants={participants} />
                        </DialogBox>
                        <div
                            className={`
                            ${styles.buttons}
                            ${classes.flexRowAlignCenterJustifyEnd}
                            `}
                        >
                            {loggedUserIsGroupOwner ? (
                                <DialogBox
                                    buttonClassName={`
                                        ${styles.deleteGroupButton}
                                        ${classes.flexRowStartCenter}
                                        `}
                                    headerText="Are you sure you want to delete this group?"
                                    openModalButtonTitle="Confirm group deletion"
                                    buttonContent={
                                        <>
                                            <span
                                                className={`
                                            material-symbols-rounded
                                            ${styles.icon}
                                            `}
                                            >
                                                delete
                                            </span>
                                            <span className={styles.text}>
                                                Delete group
                                            </span>
                                        </>
                                    }
                                >
                                    <actionFetcher.Form
                                        method="post"
                                        className={`
                                        ${styles.deleteGroupForm}
                                        ${classes.flexColumn}
                                        `}
                                    >
                                        <p>
                                            If you delete this group everything
                                            inside this conversation would be
                                            lost.
                                        </p>
                                        <button
                                            name="intent"
                                            value="delete-group"
                                            type="submit"
                                            className={`
                                            ${classes.outline1}
                                            ${styles.confirmButton}
                                            `}
                                        >
                                            Delete group
                                        </button>
                                    </actionFetcher.Form>
                                </DialogBox>
                            ) : null}
                            <DialogBox
                                buttonClassName={`
                                    ${styles.leaveGroupButton}
                                    ${classes.flexRowStartCenter}
                                    `}
                                headerText="Are you sure you want to leave this group?"
                                openModalButtonTitle="Confirm leave group"
                                buttonContent={
                                    <>
                                        <span
                                            className={`
                                            material-symbols-rounded
                                            ${styles.icon}
                                            `}
                                        >
                                            door_open
                                        </span>
                                        <span className={styles.text}>
                                            Leave group
                                        </span>
                                    </>
                                }
                            >
                                <actionFetcher.Form method="post">
                                    <button
                                        type="submit"
                                        name="intent"
                                        value="leave-group"
                                        className={`
                                        ${classes.outline1}
                                        ${styles.leaveGroupButton}
                                        `}
                                    >
                                        Leave group
                                    </button>
                                </actionFetcher.Form>
                            </DialogBox>
                        </div>
                    </div>
                </div>
            ) : (
                <div className={styles.privateLayout}>
                    {titleHtml}
                    {ppfHtml}
                    {countsContainerHtml}
                    {username && <p className={styles.username}>@{username}</p>}
                    {isLoadingFriendshipStatus ? (
                        <p className={styles.friendshipStatus}>Loading...</p>
                    ) : friendshipStatus === "ACCEPTED" ? (
                        <div
                            className={`
                            ${styles.friendshipStatus}
                            ${classes.flexRowStartCenter}
                            `}
                        >
                            <span
                                className={`
                                material-symbols-rounded
                                ${styles.icon}
                                `}
                            >
                                handshake
                            </span>
                            <p className={styles.text}>Already friends</p>
                        </div>
                    ) : (
                        <p className={styles.friendshipStatus}>
                            Not your friend.
                        </p>
                    )}
                </div>
            )}
        </section>
    );
}
