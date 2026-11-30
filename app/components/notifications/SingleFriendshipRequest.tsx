import { format } from "date-fns";
import type { FriendshipWithUserA } from "~/db/friendship.types";
import { GoogleIcon } from "../google-icon/GoogleIcon";
import { useFetcherToast } from "~/hooks/useFetcherToast";
import { NavLink, useFetcher } from "react-router";
import classes from "~/css/classes.module.css";
import styles from "./Notifications.module.css";

interface SingleFriendshipRequestProps {
    request: FriendshipWithUserA;
}

export function SingleFriendshipRequest({
    request,
}: SingleFriendshipRequestProps) {
    const fetcher = useFetcher();
    const setToastData = useFetcherToast(fetcher);

    const user = request.userA;
    const name = `${user.firstName} ${user.lastName}`;

    const isAcceptingThisRequest =
        fetcher.state !== "idle" &&
        fetcher.formData?.get("response") === "accept";

    const isRejectingThisRequestt =
        fetcher.state !== "idle" &&
        fetcher.formData?.get("response") === "reject";

    return (
        <li
            key={request.id}
            className={[
                styles.request,
                classes.flexRowJustifySpaceBetween,
            ].join(" ")}
        >
            <NavLink
                aria-label={`Go to ${name}'s profile`}
                title={`Go to ${name}'s profile`}
                to={`/users/${user.username}`}
                className={styles.link}
            >
                <img
                    className={[
                        classes.profilePictureRound,
                        classes.pictureSmall,
                        styles.ppf,
                    ].join(" ")}
                    src={user.profilePictureUrl}
                    alt={name}
                />
                <h4 className={styles.name}>{name}</h4>
                <span className={styles.username}>@{user.username}</span>
            </NavLink>
            <fetcher.Form
                onSubmit={() => {
                    setToastData({
                        loadingMessage: "Responding request...",
                        failMessage: "Error while responding request.",
                        toastId: "respond-friendship",
                    });
                }}
                method="post"
                action="/respond-friendship-request"
                className={[styles.buttons, classes.flexRowCenter].join(" ")}
            >
                <input type="hidden" name="friendshipId" value={request.id} />
                <button
                    aria-label="Reject friendship request"
                    title="Reject friendship request"
                    className={[styles.responseButton, classes.outline1].join(
                        " ",
                    )}
                    name="response"
                    value="reject"
                    type="submit"
                >
                    <GoogleIcon
                        className={[
                            styles.icon,
                            isRejectingThisRequestt ? classes.spinIcon : "",
                        ].join(" ")}
                        icon={
                            isRejectingThisRequestt
                                ? "progress_activity"
                                : "heart_broken"
                        }
                    />
                </button>
                <button
                    aria-label="Reject friendship request"
                    title="Accept friendship request"
                    className={[styles.responseButton, classes.outline1].join(
                        " ",
                    )}
                    name="response"
                    value="accept"
                    type="submit"
                >
                    <GoogleIcon
                        className={[
                            styles.icon,
                            isAcceptingThisRequest ? classes.spinIcon : "",
                        ].join(" ")}
                        icon={
                            isAcceptingThisRequest
                                ? "progress_activity"
                                : "favorite"
                        }
                    />
                </button>
            </fetcher.Form>
            <p className={styles.date}>
                {format(request.createdAt, "dd/MM/yyyy")}
            </p>
        </li>
    );
}
