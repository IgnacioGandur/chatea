import { useFetcher } from "react-router";
import classes from "~/css/classes.module.css";
import { useEffect } from "react";
import styles from "./MobileNavbar.module.css";
import { GoogleIcon } from "../google-icon/GoogleIcon";
import { getLinks } from "~/utils/getNavLinks";
import useRootData from "~/hooks/useRootData";
import { NavLink } from "react-router";

interface MobileNavbarProps {}

export function MobileNavbar({}: MobileNavbarProps) {
    const rootData = useRootData();
    const user = rootData?.user;
    const links = getLinks(!!user);

    const fetcher = useFetcher();

    useEffect(() => {}, [user]);

    return !!user ? (
        <nav
            className={`
            ${styles.navbar}
            ${classes.loggedUser}
            `}
        >
            <p>logged user links</p>
            <fetcher.Form method="post" action="/logout">
                <button type="submit">loggout</button>
            </fetcher.Form>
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
