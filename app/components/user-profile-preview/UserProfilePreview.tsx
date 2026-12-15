import classes from "~/css/classes.module.css";
import { format } from "date-fns";
import type { UsersPage } from "~/db/user.types";
import { Link } from "react-router";
import styles from "./UserProfilePreview.module.css";
import useRootData from "~/hooks/useRootData";
import SafeImage from "../safe-image/SafeImage";

interface UserProfilePreviewProps {
    user: UsersPage["users"][number];
    date: {
        text: string;
        date: Date;
    };
}

export default function UserProfilePreview({
    user,
    date,
}: UserProfilePreviewProps) {
    const rootData = useRootData();
    const loggedUser = rootData?.user;
    const name = `${user.firstName} ${user.lastName}`;
    const isLoggedUser = user.id === loggedUser?.id;

    return (
        <li className={styles.liWrapper}>
            <Link
                aria-label={`Go to ${name}'s profile`}
                title={`Go to ${name}'s profile`}
                className={styles.user}
                to={`/users/${user.username}`}
            >
                <div
                    className={`
                    ${styles.ppfWrapper}
                    ${classes.flexRowCenter}
                    `}
                >
                    <SafeImage
                        src={user.profilePictureUrl}
                        alt={name}
                        className={[
                            styles.ppf,
                            classes.profilePictureRound,
                            classes.correctImage,
                        ].join(" ")}
                    />
                </div>
                <h3
                    className={`
                    ${styles.name}
                    ${classes.ellipsisOnOverflowingText}
                    `}
                >
                    {name}
                </h3>
                <p
                    className={`
                    ${styles.username}
                    ${classes.ellipsisOnOverflowingText}
                    `}
                >
                    @{user.username}
                </p>
                <span
                    className={`
                    ${styles.joinDate}
                    ${classes.ellipsisOnOverflowingText}
                    `}
                >
                    {isLoggedUser
                        ? "You"
                        : `${date.text} ${format(date.date, "LLLL do, yyyy")}`}
                </span>
            </Link>
        </li>
    );
}
