import type { ReactNode } from "react";
import classes from "~/css/classes.module.css";
import { motion, AnimatePresence } from "motion/react";
import styles from "./ScrollContainer.module.css";
import { useRef, useState } from "react";

interface ScrollTopButtonProps {
    scrollTo?: "top" | "bottom";
    elementContainerClassName?: string;
    children: ReactNode;
}

export default function ScrollContainer({
    scrollTo = "top",
    elementContainerClassName,
    children,
}: ScrollTopButtonProps) {
    const containerRef = useRef<HTMLUListElement>(null);
    const [showScrollTop, setShowScrollTop] = useState(false);

    return (
        <div
            className={`
            ${styles.scrollWrapper}
            ${classes.flexColumn}
            `}
        >
            <ul
                ref={containerRef}
                className={`
                ${classes.flexColumn}
                ${styles.elementsContainer}
                ${elementContainerClassName ?? ""}
                `}
                onScroll={(e) =>
                    setShowScrollTop(e.currentTarget.scrollTop > 300)
                }
            >
                {children}
            </ul>
            <AnimatePresence mode="wait">
                {showScrollTop ? (
                    <motion.button
                        key="scroll-top-button"
                        className={`
                        ${styles.scrollTopButton}
                        ${classes.gridCenter}
                        `}
                        initial={{
                            x: "-50%",
                            y: "100%",
                            opacity: 0,
                        }}
                        animate={{
                            x: "-50%",
                            y: "0%",
                            opacity: 1,
                        }}
                        exit={{
                            x: "-50%",
                            y: "100%",
                            opacity: 0,
                        }}
                        type="button"
                        aria-label="Scroll to top"
                        title="Scroll to top"
                        onClick={() =>
                            containerRef.current?.scrollTo({
                                ...(scrollTo === "top"
                                    ? { top: 0 }
                                    : { bottom: 0 }),
                                // top: 0,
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
        </div>
    );
}
