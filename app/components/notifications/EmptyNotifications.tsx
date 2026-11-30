import { GoogleIcon } from "../google-icon/GoogleIcon";
import classes from "~/css/classes.module.css";
import styles from "./Notifications.module.css";

export default function EmptyNotifications() {
    return (
        <div
            className={[
                styles.emptyNotifications,
                classes.flexColumnCenter,
            ].join(" ")}
        >
            <h3 className={classes.titleSmall}>Friendship Requests</h3>
            <GoogleIcon
                className={[styles.icon, classes.iconWithGradientColors].join(
                    " ",
                )}
                icon="brightness_empty"
            />
            <p className={classes.smallText}>
                You don't have any friendship requests...
            </p>
        </div>
    );
}
