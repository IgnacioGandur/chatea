import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import styles from "./LoggedUser.module.css";
import classes from "~/css/classes.module.css";
import { NavLink, useFetcher } from "react-router";
import Popover from "~/components/popover/Popover";

interface LoggedUserProps {
    firstName: string;
    lastName: string;
    username: string;
    profilePictureUrl: string;
}

export default function LoggedUser({
    firstName,
    lastName,
    username,
    profilePictureUrl,
}: LoggedUserProps) {
    const fetcher = useFetcher();

    const userInfo = (
        <div className={styles.user}>
            <h4 className={styles.name}>
                {firstName} {lastName}
            </h4>
            <span className={styles.username}>@{username}</span>
            <img
                className={`${classes.profilePictureRound} ${classes.pictureMedium} ${styles.ppf}`}
                src={profilePictureUrl}
                alt={`${firstName} ${lastName}`}
            />
        </div>
    );

    return (
        <Popover
            anchorName="--userInfo"
            popoverTarget="links"
            buttonContent={userInfo}
            altPopoverClass={styles.altPopover}
            anchorButtonAriaLabel="Show profile options"
        >
            <div className={styles.links}>
                <NavLink className={styles.link} to="/dashboard">
                    <GoogleIcon icon="dashboard" className={styles.icon} />
                    <span className={styles.text}>Dashboard</span>
                </NavLink>
                <div className={styles.separator}></div>
                <fetcher.Form action="/logout" method="post">
                    <button
                        className={`${styles.link} ${styles.logout}`}
                        type="submit"
                    >
                        <GoogleIcon
                            icon="output_circle"
                            className={styles.icon}
                        />
                        <span className={styles.text}>Logout</span>
                    </button>
                </fetcher.Form>
            </div>
        </Popover>
    );
}
