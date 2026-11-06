import logoDark from "/images/icon_light.svg";
import logoLight from "/images/icon_dark.svg";
import styles from "./About.module.css";
import classes from "~/css/classes.module.css";
import PageHeader from "~/components/page-header/PageHeader";

export default function About() {
    return (
        <main
            className={`
            ${styles.about}
            ${classes.flexColumn}
            `}
        >
            <PageHeader
                icon="info"
                title="About"
            />
            <div
                className={`
                ${styles.wrapper}
                ${classes.flexColumnAlignCenterJustifyCenter}
                `}
            >
                <title>About This Website | Chateá!</title>
                <picture>
                    <source
                        srcSet={logoDark}
                        media="(prefers-color-scheme: dark)"
                    />
                    <img
                        src={logoLight}
                        alt="Website logo"
                        className={styles.logo}
                    />
                </picture>
                <h1
                    className={`
                ${styles.title}
                `}
                >
                    About this website
                </h1>
                <p className={styles.para}>
                    Chateá! is a simple messaging app that allows you to
                    communicate with people all over the world. Simple, fast,
                    modern and easy!
                </p>
                <div className={styles.author}>
                    <div
                        className={`
                    ${styles.closed}
                    ${classes.flexRowAlignCenterJustifyCenter}
                    `}
                    >
                        <span className={styles.letter}>J</span>
                        <span
                            aria-hidden
                            className={`
                        material-symbols-rounded
                        ${styles.icon}
                        `}
                        >
                            crown
                        </span>
                        <span className={styles.letter}>I</span>
                    </div>
                    <div
                        className={`
                    ${styles.opened}
                    ${classes.flexRowAlignCenterJustifyCenter}
                    `}
                    >
                        <p className={styles.authorName}>
                            Created by Ignacio Gandur 🇦🇷
                        </p>
                    </div>
                </div>
                <div className={styles.grid}>
                    {Array.from({ length: 9 }).map((_, i) => {
                        return (
                            <div className={styles.item}>
                                <p className={styles.subItem}>{i}</p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </main>
    );
}
