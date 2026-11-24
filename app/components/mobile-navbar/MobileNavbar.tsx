import classes from "~/css/classes.module.css";
import { useEffect, useState } from "react";
import styles from "./MobileNavbar.module.css";
import { GoogleIcon } from "../google-icon/GoogleIcon";
import { getLinks } from "~/utils/getNavLinks";
import useRootData from "~/hooks/useRootData";
import { NavLink, useFetcher } from "react-router";

interface MobileNavbarProps {}

export function MobileNavbar({}: MobileNavbarProps) {
    const rootData = useRootData();
    const user = rootData?.user;
    const links = getLinks(!!user);

    const fetcher = useFetcher();

    useEffect(() => {}, [user]);

    const [showLoggedUser, setShowLoggedUser] = useState(false);

    const name = `${user?.firstName} ${user?.lastName}`;

    return !!user ? (
        <nav
            className={`
            ${styles.navbar}
            ${styles.loggedUser}
            ${classes.flexColumn}
            `}
        >
            {showLoggedUser && (
                <article
                    className={`
                    ${styles.userData}
                    ${classes.flexRowAlignCenterJustifyBetween}
                    `}
                >
                    <div className={styles.user}>
                        <img
                            src={user.profilePictureUrl}
                            alt={name}
                            className={`
                            ${styles.ppf}
                            ${classes.profilePictureRound}
                            ${classes.pictureSmall}
                            ${classes.correctImage}
                            `}
                        />
                        <p className={styles.name}>{name}</p>
                        <p className={styles.username}>@{user.username}</p>
                    </div>
                    <fetcher.Form
                        method="post"
                        action="/logout"
                        className={styles.logoutForm}
                    >
                        <button
                            type="submit"
                            className={`
                            ${styles.logoutButton}
                            ${classes.flexRowStartCenter}
                            `}
                        >
                            <GoogleIcon className={styles.icon} icon="logout" />
                            <span className={styles.text}>Logout</span>
                        </button>
                    </fetcher.Form>
                </article>
            )}
            <ul
                className={`
                ${styles.links}
                ${classes.flexRowAlignCenterJustifyBetween}
                `}
            >
                {links.map((l) => {
                    return (
                        <li key={l.text} className={styles.linkWrapper}>
                            <NavLink
                                to={l.to}
                                className={({ isActive }) => {
                                    return `
                                    ${styles.link}
                                    ${classes.flexColumnAlignStartJustifyCenter}
                                    ${isActive ? styles.active : ""}
                                    `;
                                }}
                            >
                                {({ isPending }) => {
                                    return (
                                        <GoogleIcon
                                            className={`
                                            ${styles.icon}
                                            ${isPending ? classes.spinIcon1sLinearInfinite : ""}
                                            `}
                                            icon={
                                                isPending
                                                    ? "progress_activity"
                                                    : l.icon
                                            }
                                        />
                                    );
                                }}
                            </NavLink>
                        </li>
                    );
                })}
                <div className={styles.linkWrapper}>
                    <button
                        className={`
                            ${styles.link}
                            ${classes.flexRowCenter}
                            `}
                        onClick={() => setShowLoggedUser((prev) => !prev)}
                    >
                        <GoogleIcon
                            className={styles.icon}
                            icon={
                                showLoggedUser
                                    ? "arrow_circle_down"
                                    : "arrow_circle_up"
                            }
                        />
                    </button>
                </div>
            </ul>
        </nav>
    ) : (
        <nav
            className={`
            ${styles.navbar}
            ${styles.unloggedUser}
            `}
        >
            {links.map((l) => {
                return (
                    <NavLink
                        key={l.text}
                        to={l.to}
                        className={({ isActive }) => {
                            return `
                            ${styles.link}
                            ${isActive ? styles.active : ""}
                            `;
                        }}
                    >
                        <GoogleIcon className={styles.icon} icon={l.icon} />
                        <span className={styles.text}>{l.text}</span>
                    </NavLink>
                );
            })}
        </nav>
    );
}
