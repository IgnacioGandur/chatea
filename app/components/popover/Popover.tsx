import classes from "~/css/classes.module.css";
import { type ReactNode, useId } from "react";
import styles from "./Popover.module.css";

interface PopoverProps {
    buttonContent: React.ReactNode | string;
    altPopoverClass?: string;
    anchorButtonClass?: string;
    popoverContainerClass?: string;
    anchorButtonTitle?: string;
    anchorButtonAriaLabel: string;
    children: ReactNode;
}

export default function Popover({
    buttonContent,
    altPopoverClass,
    anchorButtonClass,
    popoverContainerClass,
    anchorButtonTitle,
    anchorButtonAriaLabel,
    children,
}: PopoverProps) {
    const id = useId();
    const anchorName = `--anchor-${id.replace(/^a-zA-Z0-9_-/g, "")}`; // Remove characters that are not letters, numbers or hyphens.

    return (
        <div
            className={`
            ${styles.popoverContainer}
            ${popoverContainerClass}
            `}
        >
            <button
                type="button"
                aria-label={anchorButtonAriaLabel}
                title={anchorButtonTitle}
                popoverTarget={id}
                className={[
                    anchorButtonClass ?? styles.anchor,
                    classes.outline1,
                ].join(" ")}
                style={{
                    anchorName,
                }}
            >
                {buttonContent}
            </button>
            <div
                popover="auto"
                className={`
                ${styles.popover}
                ${altPopoverClass ? altPopoverClass : ""}
                `}
                id={id}
                style={{
                    positionAnchor: anchorName,
                }}
            >
                {children}
            </div>
        </div>
    );
}
