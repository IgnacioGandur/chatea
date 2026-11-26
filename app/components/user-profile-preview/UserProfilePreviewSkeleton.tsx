import classes from "~/css/classes.module.css";
import styles from "./UserProfilePreview.module.css";

export function UserProfilePreviewSkeleton() {
    return (
        <li className={styles.liWrapper}>
            <div className={styles.skeleton}>
                <div
                    className={`
                    ${styles.ppfWrapper}
                    ${classes.flexRowCenter}
                    `}
                >
                    <div
                        className={`
                        ${styles.ppf}
                        ${classes.profilePictureRound}
                        ${classes.correctImage}
                        ${classes.suspenseBackgroundAnimation}
                        `}
                    ></div>
                </div>
                <span
                    aria-hidden
                    className={`
                    ${styles.name}
                    ${classes.ellipsisOnOverflowingText}
                    ${classes.suspenseBackgroundAnimation}
                    `}
                >
                    aaaaaaaaaaaaaaa aaaaaaaaaaa
                </span>
                <span
                    aria-hidden
                    className={`
                    ${styles.username}
                    ${classes.ellipsisOnOverflowingText}
                    ${classes.suspenseBackgroundAnimation}
                    `}
                >
                    @aaaaaaaaaaaaaaaaaaa
                </span>
                <span
                    className={`
                    ${styles.joinDate}
                    ${classes.ellipsisOnOverflowingText}
                    ${classes.suspenseBackgroundAnimation}
                    `}
                >
                    aaaaaa aa aaaaaaaa
                </span>
            </div>
        </li>
    );
}
