import { ParticipantsList } from "./ParticipantsList";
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
import { GoogleIcon } from "~/components/google-icon/GoogleIcon";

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
            className={[
                styles.ppf,
                classes.profilePictureRound,
                classes.pictureMedium,
                classes.correctImage,
            ].join(" ")}
        />
    );

    const titleHtml = <h3 className={styles.title}>{title}</h3>;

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
                className={`
                    ${styles.header}
                    ${classes.flexRowAlignCenterJustifyBetween}
                    `}
                icon={isGroup ? "groups_3" : "domino_mask"}
                title={isGroup ? "Group Conversation" : "Private Conversation"}
            >
                <button
                    onClick={closeInfo}
                    className={`
                    ${styles.closeInfoButton}
                    ${classes.flexRowStartCenter}
                    ${classes.outline1}
                    `}
                >
                    <GoogleIcon className={styles.icon} icon="close" />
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
                        <div
                            className={`
                            ${styles.buttons}
                            ${classes.flexRowAlignCenterJustifyEnd}
                            `}
                        >
                            {loggedUserIsGroupOwner ? (
                                <DialogBox
                                    dialogBoxClassName={styles.dialogBoxWrapper}
                                    buttonClassName={[
                                        styles.deleteGroupButton,
                                        classes.flexRowStartCenter,
                                        classes.outline1,
                                    ].join(" ")}
                                    openModalButtonTitle="Confirm group deletion"
                                    buttonContent={
                                        <>
                                            <GoogleIcon
                                                icon="delete"
                                                className={styles.icon}
                                            />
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
                                        <h2>Delete group?</h2>
                                        <p>
                                            If this group has other users,
                                            ownership is going to be transferred
                                            to one of them, otherwise, the group
                                            and the messages in it are going to
                                            be deleted.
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
                                dialogBoxClassName={styles.dialogBoxWrapper}
                                buttonClassName={[
                                    styles.leaveGroupButton,
                                    classes.flexRowStartCenter,
                                    classes.outline1,
                                ].join(" ")}
                                openModalButtonTitle="Confirm leave group"
                                buttonContent={
                                    <>
                                        <GoogleIcon
                                            icon="door_open"
                                            className={styles.icon}
                                        />
                                        <span className={styles.text}>
                                            Leave group
                                        </span>
                                    </>
                                }
                            >
                                <actionFetcher.Form
                                    method="post"
                                    className={[
                                        styles.leaveGroupForm,
                                        classes.flexColumn,
                                    ].join(" ")}
                                >
                                    <h2>Leave group?</h2>
                                    <p>
                                        Please confirm you want to leave this
                                        group.
                                    </p>
                                    <button
                                        type="submit"
                                        name="intent"
                                        value="leave-group"
                                        className={[
                                            classes.outline1,
                                            styles.confirmButton,
                                        ].join(" ")}
                                    >
                                        Leave group
                                    </button>
                                </actionFetcher.Form>
                            </DialogBox>
                        </div>
                        {ppfHtml}
                        {titleHtml}
                        {isGroup ? (
                            <p className={styles.description}>{description}</p>
                        ) : null}
                        {countsContainerHtml}
                        <DialogBox
                            dialogClassName={styles.participantsDialog}
                            dialogBoxClassName={styles.participantsDialogBox}
                            openModalButtonTitle="Show participants list"
                            buttonContent={
                                <section
                                    className={[
                                        styles.participants,
                                        classes.flexColumn,
                                    ].join(" ")}
                                >
                                    <h4>Participants</h4>
                                    <div
                                        className={[
                                            styles.participantsContainer,
                                            classes.flexRowStartCenter,
                                        ].join(" ")}
                                    >
                                        {visibleParticipants.map((p) => {
                                            const participantPpf =
                                                p.user.profilePictureUrl;
                                            const participantName = `${p.user.firstName} ${p.user.lastName}`;

                                            return (
                                                <li
                                                    key={p.userId}
                                                    className={[
                                                        styles.participant,
                                                        classes.gridCenter,
                                                    ].join(" ")}
                                                >
                                                    <img
                                                        src={participantPpf}
                                                        alt={`${participantName} avatar`}
                                                        className={[
                                                            styles.ppf,
                                                            classes.pictureSmall,
                                                            classes.correctImage,
                                                            classes.profilePictureRound,
                                                        ].join(" ")}
                                                    />
                                                </li>
                                            );
                                        })}
                                        {participants.length >
                                        visibleParticipants.length ? (
                                            <li
                                                className={[
                                                    styles.participant,
                                                    styles.moreParticipants,
                                                    classes.gridCenter,
                                                ].join(" ")}
                                            >
                                                <div
                                                    className={[
                                                        styles.ppf,
                                                        classes.pictureSmall,
                                                        classes.correctImage,
                                                        classes.profilePictureRound,
                                                        classes.gridCenter,
                                                    ].join(" ")}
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
                            <h3 className={styles.participantsDialogTitle}>
                                Participants in "{title}" group (
                                {participants.length}){" "}
                            </h3>
                            <ParticipantsList participants={participants} />
                        </DialogBox>
                    </div>
                </div>
            ) : (
                <div className={styles.privateLayout}>
                    {isLoadingFriendshipStatus ? (
                        <p className={styles.friendshipStatus}>Loading...</p>
                    ) : friendshipStatus === "ACCEPTED" ? (
                        <div
                            className={`
                            ${styles.friendshipStatus}
                            ${classes.flexRowStartCenter}
                            `}
                        >
                            <GoogleIcon
                                icon="handshake"
                                className={styles.icon}
                            />
                            <p className={styles.text}>Already friends</p>
                        </div>
                    ) : (
                        <p className={styles.friendshipStatus}>
                            Not your friend.
                        </p>
                    )}
                    {titleHtml}
                    {ppfHtml}
                    {username && <p className={styles.username}>@{username}</p>}
                    {countsContainerHtml}
                </div>
            )}
        </section>
    );
}
