import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import styles from "./SingleUser.module.css";
import classes from "~/css/classes.module.css";

export default function SingleUserSuspense() {
    return (
        <div
            className={`
                ${styles.user}
                ${styles.suspense}
            `}
        >
            <div
                className={`
                    ${styles.linkToProfile}
                    ${classes.flexRowStartCenter}
                `}
            >
                <div
                    className={`
                        ${styles.ppf}
                        ${classes.suspenseBackgroundAnimation}
                    `}
                ></div>
                <div
                    className={`
                        ${styles.name}
                        ${classes.suspenseBackgroundAnimation}
                    `}
                >
                    User Name
                </div>
                <div
                    className={`
                        ${styles.username}
                        ${classes.suspenseBackgroundAnimation}
                    `}
                >
                    @username.username
                </div>
            </div>
            <div
                className={`
                    ${styles.buttons}
                    ${classes.flexRowStartCenter}
                `}
            >
                <div
                    className={`
                        ${styles.button}
                        ${classes.roundDefaultButton}
                        ${classes.suspenseBackgroundAnimation}
                    `}
                >
                    <GoogleIcon
                        ariaHidden
                        icon="info"
                        className={classes.defaultIcon}
                    />
                </div>
                <div
                    className={`
                        ${styles.button}
                        ${classes.roundDefaultButton}
                        ${classes.suspenseBackgroundAnimation}
                    `}
                >
                    <GoogleIcon
                        ariaHidden
                        icon="info"
                        className={classes.defaultIcon}
                    />
                </div>
            </div>
        </div>
    );
}
