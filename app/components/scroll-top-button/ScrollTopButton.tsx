import classes from "~/css/classes.module.css";
import { motion, AnimatePresence } from "motion/react";
import styles from "./ScrollTopButton.module.css";

interface ScrollTopButtonProps {
    showScrollTop: boolean;
    containerRef:
        | React.RefObject<HTMLUListElement | null>
        | React.RefObject<HTMLDivElement | null>;
}

export default function ScrollTopButton({
    showScrollTop,
    containerRef,
}: ScrollTopButtonProps) {
    if (!containerRef) return;

    return (
        <AnimatePresence mode="wait">
            {showScrollTop ? (
                <motion.button
                    key="scroll-top-button"
                    initial={{
                        transform: "translate(0%, 100%)",
                        opacity: 0,
                    }}
                    animate={{
                        transform: "translate(0%, 0%)",
                        opacity: 1,
                    }}
                    exit={{
                        transform: "translate(0%, 100%)",
                        opacity: 0,
                    }}
                    type="button"
                    className={`
                        ${styles.scrollTopButton}
                        ${classes.gridCenter}
                    `}
                    aria-label="Scroll to top"
                    title="Scroll to top"
                    onClick={() =>
                        containerRef.current?.scrollTo({
                            top: 0,
                            behavior: "smooth",
                        })
                    }
                >
                    <span
                        aria-hidden
                        className={`
                            material-symbols-rounded
                            ${styles.icon}
                        `}
                    >
                        keyboard_arrow_up
                    </span>
                </motion.button>
            ) : null}
        </AnimatePresence>
    );
}
