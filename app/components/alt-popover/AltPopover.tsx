import type { MaterialSymbol } from "material-symbols";
import styles from "./AltPopover.module.css";
import { useRef, useState } from "react";
import { useClickOutside } from "~/hooks/useClickOutside";
import { GoogleIcon } from "../google-icon/GoogleIcon";

interface AltPopoverProps {
    popoverPosition?: "left" | "bottom" | "top" | "right";
    className?: string;
    buttonClassName?: string;
    icon?: MaterialSymbol;
    popoverContentClass?: string;
    children: React.ReactNode;
}

export default function AltPopover({
    popoverPosition = "left",
    className,
    buttonClassName,
    icon = "more_horiz",
    popoverContentClass,
    children,
}: AltPopoverProps) {
    const popoverRef = useRef<HTMLDivElement>(null);
    const [showPopover, setShowPopover] = useState(false);

    function togglePopover() {
        setShowPopover((prev) => !prev);
    }

    useClickOutside(popoverRef, showPopover, setShowPopover);

    return (
        <div className={`${styles.popover} ${className ? className : ""}`}>
            <button
                onClick={togglePopover}
                className={`${styles.showPopoverButton} ${buttonClassName ? buttonClassName : ""}`}
            >
                <GoogleIcon className={styles.icon} icon={icon} />
            </button>
            {showPopover ? (
                <div
                    ref={popoverRef}
                    className={`${styles.content} ${styles[popoverPosition]} ${popoverContentClass}`}
                >
                    {children}
                </div>
            ) : null}
        </div>
    );
}
