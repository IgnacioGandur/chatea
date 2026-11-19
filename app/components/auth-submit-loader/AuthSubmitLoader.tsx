import { motion, type MotionProps } from "motion/react";
import { BarLoader } from "react-spinners";
import classes from "~/css/classes.module.css";
import styles from "./AuthSubmitLoader.module.css";

interface AuthSubmitLoaderProps {
    mainText: string;
    secondaryText: string;
    includeMotionProps?: boolean;
}

export function AuthSubmitLoader({
    mainText,
    secondaryText,
    includeMotionProps = false,
}: AuthSubmitLoaderProps) {
    const motionProps: MotionProps = {
        initial: {
            opacity: 0,
        },
        animate: {
            opacity: 1,
            transition: { duration: 1 },
        },
        exit: {
            opacity: 0,
        },
    };

    const content = (
        <>
            <h2
                className={`
                ${styles.title}
                ${classes.textSlimCenterSecondaryFont}
                `}
            >
                {mainText}
            </h2>
            <BarLoader color="var(--color-main)" />
            <p
                className={`
                ${styles.para}
                ${classes.smallText}
                `}
            >
                {secondaryText}
            </p>
        </>
    );

    const cssStyles = `
            ${styles.authSubmitLoader}
            ${classes.flexColumnCenter}
            `;

    return includeMotionProps ? (
        <motion.div {...motionProps} className={cssStyles}>
            {content}
        </motion.div>
    ) : (
        <div className={cssStyles}>{content}</div>
    );
}
