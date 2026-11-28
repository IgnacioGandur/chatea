import { format } from "date-fns";
import { useFetcherToast } from "~/hooks/useFetcherToast";
import Popover from "~/components/popover/Popover";
import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import RoundInfoTooltip from "~/components/round-info-tooltip/RoundInfoTooltip";
import { useFetcher } from "react-router";
import type { GroupConversation } from "~/db/groups.types";
import classes from "~/css/classes.module.css";
import styles from "./Groups.module.css";

interface SingleGroupProps {
    group: GroupConversation;
    loggedUserId: number;
}

export default function SingleGroup({ group, loggedUserId }: SingleGroupProps) {
    const fetcher = useFetcher();

    const loggedUserIsGroupOwner = loggedUserId === group.ownerId;

    const setToastData = useFetcherToast(fetcher);

    const loggedUserIsGroupParticipant = group.participants.find(
        (participant) => {
            return (
                participant.userId === loggedUserId &&
                participant.role !== "OWNER"
            );
        },
    );

    const currentIntent = fetcher.formData?.get("intent");

    const isIdle = fetcher.state === "idle";

    const currentGroupId = Number(fetcher.formData?.get("conversationId"));

    // If the user is currently joining or leaving this group.
    const isJoiningOrLeavingThisGroup =
        !isIdle &&
        (currentIntent === "join-group" ||
            (currentIntent === "leave-group" && currentGroupId === group.id));

    const groupOwner = group.owner!;

    const groupOwnerName = `${groupOwner.firstName} ${groupOwner.lastName}`;

    const displayedParticipants =
        group.participants.length > 10
            ? group.participants.slice(0, 9)
            : group.participants;

    const hasMoreParticipants = group.participants.length > 10;

    return (
        <article key={group.id} className={styles.group}>
            {loggedUserIsGroupOwner && (
                <RoundInfoTooltip
                    className={styles.yourGroup}
                    icon="crown"
                    tooltipMessage="Your group"
                />
            )}
            {loggedUserIsGroupOwner ? null : isJoiningOrLeavingThisGroup ? (
                <div
                    className={[
                        classes.roundDefaultButton,
                        styles.loadingButton,
                    ].join(" ")}
                >
                    <GoogleIcon
                        icon="progress_activity"
                        className={[styles.icon, classes.spinIcon].join(" ")}
                    />
                </div>
            ) : loggedUserIsGroupParticipant ? (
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
                        method="post"
                        onSubmit={() =>
                            setToastData({
                                loadingMessage: "Leaving group...",
                                failMessage: "Error while leaving group.",
                                toastId: "leave-group",
                            })
                        }
                        className={[
                            styles.leaveGroupForm,
                            classes.flexColumn,
                            classes.floatingForm,
                        ].join(" ")}
                    >
                        <input
                            type="hidden"
                            name="intent"
                            value="leave-group"
                        />
                        <input
                            type="hidden"
                            name="conversationId"
                            value={group.id}
                        />
                        <h2 className={classes.titleSmall}>Leave group?</h2>
                        <div className={classes.separator}></div>
                        <button
                            className={[
                                styles.button,
                                classes.flexRowCenter,
                            ].join(" ")}
                            type="submit"
                        >
                            <span className={styles.text}>Confirm</span>
                        </button>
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
                                failMessage: "Error while joining group.",
                                toastId: "join-group",
                            })
                        }
                        className={[
                            styles.joinGroupForm,
                            classes.flexColumn,
                            classes.floatingForm,
                        ].join(" ")}
                    >
                        <input
                            type="hidden"
                            name="conversationId"
                            value={group.id}
                        />
                        <input type="hidden" name="intent" value="join-group" />
                        <h2 className={classes.titleSmall}>Join group?</h2>
                        <div className={classes.separator}></div>
                        <button
                            className={[
                                styles.button,
                                classes.flexRowCenter,
                            ].join(" ")}
                            type="submit"
                        >
                            <span className={styles.text}>Confirm</span>
                        </button>
                    </fetcher.Form>
                </Popover>
            )}
            <img
                src={group.profilePicture ?? undefined}
                alt={group.title ?? "Group profile"}
                className={[
                    styles.ppf,
                    classes.profilePictureRound,
                    classes.pictureBig,
                ].join(" ")}
            />
            <h2 className={styles.groupTitle}>{group.title}</h2>
            <p className={[classes.smallText, styles.description].join(" ")}>
                {group.description}
            </p>
            <div
                className={[styles.participants, classes.flexColumn].join(" ")}
            >
                <div
                    className={[
                        styles.headerText,
                        classes.flexRowStartCenter,
                    ].join(" ")}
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
                                    className={[
                                        styles.participantPpf,
                                        classes.profilePictureRound,
                                        classes.pictureSmall,
                                    ].join(" ")}
                                    src={participant.user.profilePictureUrl}
                                    alt={name}
                                />
                            </li>
                        );
                    })}
                    {hasMoreParticipants && (
                        <div
                            className={[
                                classes.pictureSmall,
                                classes.profilePictureRound,
                                styles.moreParticipants,
                                styles.participant,
                                classes.flexRowCenter,
                            ].join(" ")}
                        >
                            <GoogleIcon icon="add" className={styles.icon} />
                        </div>
                    )}
                </ul>
            </div>
            <div className={[styles.groupOwner, classes.flexColumn].join(" ")}>
                <div
                    className={[
                        styles.headerText,
                        classes.flexRowStartCenter,
                    ].join(" ")}
                >
                    <GoogleIcon icon="crown" className={styles.icon} />
                    <span className={styles.text}>Group Owner</span>
                </div>
                <div className={styles.ownerInfo}>
                    <img
                        src={groupOwner.profilePictureUrl}
                        alt={groupOwnerName}
                        className={[
                            styles.ppf,
                            classes.profilePictureRound,
                            classes.correctImage,
                            classes.pictureMedium,
                        ].join(" ")}
                    />
                    <h3 className={styles.name}>{groupOwnerName}</h3>
                    <span className={styles.username}>
                        @{groupOwner.username}
                    </span>
                </div>
            </div>
            <p
                className={[
                    styles.creationDate,
                    classes.textSmallSecondary,
                ].join(" ")}
            >
                Created {format(group.createdAt, "MMMM do, yyyy 'at' hh:mm aa")}
            </p>
        </article>
    );
}
