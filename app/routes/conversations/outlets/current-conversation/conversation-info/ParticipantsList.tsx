import { NavLink, useFetcher } from "react-router";
import classes from "~/css/classes.module.css";
import { format } from "date-fns";
import type { ParticipantInCurrentConversation as Participant } from "~/db/participant.types";
import styles from "./ParticipantsList.module.css";
import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import Popover from "~/components/popover/Popover";
import useRootData from "~/hooks/useRootData";
import { ButtonWithIconAndText } from "~/components/button-with-icon-and-text/ButtonWithIconAndText";

interface SingleParticipantProps {
    participant: Participant;
    loggedUserAsParticipant: Participant;
}

function SingleParticipant({
    participant,
    loggedUserAsParticipant,
}: SingleParticipantProps) {
    const fetcher = useFetcher();
    const name = `${participant.user.firstName} ${participant.user.lastName}`;
    const { role } = participant;

    const { profilePictureUrl: ppf, joinedOn, username } = participant.user;

    const isLoggedUser = participant.userId === loggedUserAsParticipant.userId;

    const showRemoveButton = isLoggedUser
        ? null
        : loggedUserAsParticipant.role === "OWNER" ||
          (loggedUserAsParticipant.role === "ADMIN" && role === "USER");

    const showParticipantOptions = isLoggedUser
        ? null
        : loggedUserAsParticipant.role === "OWNER";

    const isSubmitting = fetcher.state === "submitting";

    return isSubmitting ? (
        <div
            className={[
                styles.participant,
                styles.loader,
                classes.gridCenter,
            ].join(" ")}
        >
            <GoogleIcon
                icon="progress_activity"
                className={[styles.loaderIcon, classes.spinIcon].join(" ")}
            />
        </div>
    ) : (
        <article
            className={[styles.participant, classes.flexColumnCenter].join(" ")}
        >
            {isLoggedUser && (
                <span className={[styles.youText, classes.smallText].join(" ")}>
                    You
                </span>
            )}
            {showRemoveButton && (
                <Popover
                    anchorButtonClass={[
                        styles.removeFromGroupButton,
                        classes.flexRowCenter,
                        classes.outline1,
                    ].join(" ")}
                    anchorButtonTitle={`Remove ${name} from this group`}
                    anchorButtonAriaLabel="Remove this user"
                    buttonContent={
                        <GoogleIcon icon="close" className={styles.icon} />
                    }
                >
                    <fetcher.Form
                        method="post"
                        className={styles.removeParticipantForm}
                    >
                        <input
                            type="hidden"
                            name="intent"
                            value="remove-user"
                        />
                        <input
                            type="hidden"
                            name="participantId"
                            value={participant.userId}
                        />
                        <p>{`Remove ${name} from this group?`}</p>
                        <span className={styles.clarification}>
                            (This can't be undone)
                        </span>
                        <ButtonWithIconAndText
                            className={[styles.formButton, styles.delete].join(
                                " ",
                            )}
                            type="submit"
                            icon="delete"
                            text="Delete"
                        />
                    </fetcher.Form>
                </Popover>
            )}
            {showParticipantOptions && (
                <Popover
                    anchorButtonClass={[
                        styles.participantOptionsButton,
                        classes.flexRowCenter,
                        classes.outline1,
                    ].join(" ")}
                    anchorButtonAriaLabel="Show options for this participant"
                    buttonContent={
                        <GoogleIcon icon="more_horiz" className={styles.icon} />
                    }
                >
                    <fetcher.Form
                        className={[styles.participantOptionsForm].join(" ")}
                        method="post"
                    >
                        <p>Update participant role</p>
                        <input
                            type="hidden"
                            name="intent"
                            value="update-participant-role"
                        />
                        <input
                            type="hidden"
                            name="role"
                            value={role === "ADMIN" ? "USER" : "ADMIN"}
                        />
                        <input
                            type="hidden"
                            name="participantId"
                            value={participant.userId}
                        />
                        <ButtonWithIconAndText
                            className={[
                                styles.formButton,
                                styles.adminship,
                            ].join(" ")}
                            type="submit"
                            icon={
                                role === "ADMIN"
                                    ? "remove_moderator"
                                    : "add_moderator"
                            }
                            text={
                                role === "ADMIN"
                                    ? "Remove adminship"
                                    : "Give adminship"
                            }
                        />
                    </fetcher.Form>
                </Popover>
            )}
            <NavLink
                className={[styles.profileLink, classes.flexColumnCenter].join(
                    " ",
                )}
                aria-label={`Go to ${name}'s profile`}
                title={`Go to ${name}'s profile`}
                to={`/users/${username}`}
            >
                <div className={styles.outerWrapper}>
                    <div className={styles.innerWrapper}>
                        {role !== "USER" && (
                            <GoogleIcon
                                title={`Group ${role.toLowerCase()}`}
                                className={[
                                    styles.roleIcon,
                                    classes.textWithMainColorsGradient,
                                ].join(" ")}
                                icon={role === "OWNER" ? "crown" : "security"}
                            />
                        )}
                        <img
                            src={ppf}
                            alt={name}
                            className={[
                                styles.ppf,
                                classes.correctImage,
                                classes.profilePictureRound,
                                classes.pictureMedium,
                            ].join(" ")}
                        />
                    </div>
                </div>
                <h3 className={styles.name}>{name}</h3>
                <p
                    className={[
                        styles.username,
                        classes.textMainDimmedItalic,
                    ].join(" ")}
                >
                    @{username}
                </p>
            </NavLink>
            <span
                className={[styles.joinDate, classes.textMainDimmedItalic].join(
                    " ",
                )}
            >
                Joined this group on {format(joinedOn, "dd/MM/yyyy")}
            </span>
        </article>
    );
}

interface ParticipantsListProps {
    participants: Participant[];
}
export function ParticipantsList({ participants }: ParticipantsListProps) {
    const rootData = useRootData();
    const user = rootData!.user;

    if (!participants) {
        console.error("Need to pass participants list.");
        return;
    }

    const owner = participants.find((p) => p.role === "OWNER")!; // At least 1 participant is going to have the role OWNER.
    const admins = participants.filter((p) => p.role === "ADMIN");
    const regularParticipants = participants.filter((p) => p.role === "USER");
    const loggedUserAsParticipant = participants.find(
        (p) => p.userId === user!.id,
    )!;

    return participants.length === 0 ? (
        <section className={styles.noParticipants}>
            <p>No participants.</p>
        </section>
    ) : (
        <section className={styles.participantsList}>
            {[owner, ...admins, ...regularParticipants].map((p) => {
                return (
                    <SingleParticipant
                        key={p.userId}
                        loggedUserAsParticipant={loggedUserAsParticipant}
                        participant={p}
                    />
                );
            })}
        </section>
    );
}
