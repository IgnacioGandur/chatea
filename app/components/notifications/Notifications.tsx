import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import styles from "./Notifications.module.css";
import classes from "~/css/classes.module.css";
import Popover from "~/components/popover/Popover";
import { Await } from "react-router";
import { Suspense } from "react";
import useRootData from "~/hooks/useRootData";
import { FriendshipRequestsList } from "./FriendshipRequestsList";

export function Notifications() {
    const rootData = useRootData();
    const friendshipRequestsPromise = rootData?.friendshipRequestsPromise;

    const icon = <GoogleIcon icon="notifications" className={styles.icon} />;

    const suspenseLoaderButton = (
        <button
            className={[
                classes.roundDefaultButton,
                classes.suspenseBackgroundAnimation,
            ].join(" ")}
        >
            <GoogleIcon icon="abc" className={classes.loaderIcon} />
        </button>
    );

    if (!friendshipRequestsPromise) return;

    return (
        <Suspense fallback={suspenseLoaderButton}>
            <Await resolve={friendshipRequestsPromise}>
                {(requests) => {
                    return (
                        <div
                            className={[
                                styles.notifications,
                                classes.flexRowCenter,
                            ].join(" ")}
                        >
                            {requests.length > 0 && (
                                <span className={styles.indicator}></span>
                            )}
                            <Popover
                                buttonContent={icon}
                                anchorButtonTitle="Open notifications"
                                anchorButtonAriaLabel="Open your notifications."
                                altPopoverClass={styles.altPopoverClass}
                                popoverContainerClass={
                                    styles.popoverContainerClass
                                }
                                anchorButtonClass={classes.roundDefaultButton}
                            >
                                <FriendshipRequestsList
                                    className={styles.altRequestsContainer}
                                    requests={requests}
                                />
                            </Popover>
                        </div>
                    );
                }}
            </Await>
        </Suspense>
    );
}
