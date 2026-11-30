import { GoogleIcon } from "../google-icon/GoogleIcon";
import { SingleFriendshipRequest } from "./SingleFriendshipRequest";
import classes from "~/css/classes.module.css";
import EmptyNotifications from "./EmptyNotifications";
import type { FriendshipWithUserA } from "~/db/friendship.types";
import styles from "./Notifications.module.css";

export const friendshipRequestsHeader = (
    <header className={[styles.header, classes.flexRowStartCenter].join(" ")}>
        <GoogleIcon
            icon="handshake"
            className={[styles.icon, classes.textWithMainColorsGradient].join(
                " ",
            )}
        />
        <div className={classes.ballSeparator}></div>
        <h3>Friendship requests</h3>
    </header>
);

interface FriendshipRequestsListProps {
    requests: FriendshipWithUserA[];
    className?: string;
}

export function FriendshipRequestsList({
    className,
    requests,
}: FriendshipRequestsListProps) {
    return requests.length === 0 ? (
        <EmptyNotifications />
    ) : (
        <div className={[styles.wrapper, classes.flexColumn].join(" ")}>
            {friendshipRequestsHeader}
            <div
                className={[styles.separator, classes.separator].join(" ")}
            ></div>
            <ul
                className={[
                    styles.requestsContainer,
                    classes.flexColumn,
                    className ?? "",
                ].join("  ")}
            >
                {requests.map((r) => {
                    return <SingleFriendshipRequest key={r.id} request={r} />;
                })}
            </ul>
        </div>
    );
}
