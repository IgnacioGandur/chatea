import classes from "~/css/classes.module.css";
import { NavLink } from "react-router";
import styles from "./ConversationsIndex.module.css";
import Logo from "~/components/logo/Logo";

export default function ConversationsIndex() {
    return (
        <div
            className={`
            ${styles.index}
            ${classes.flexColumnCenter}
            `}
        >
            <title>Your Conversations | Chateá!</title>
            <meta
                name="description"
                content="All your conversations with your friends in Chateá!"
            />
            <h1 className={styles.title}>Your Conversations</h1>
            <Logo />
            <NavLink
                to="/users"
                className={styles.link}
            >
                Find new friends here!
            </NavLink>
        </div>
    );
}
