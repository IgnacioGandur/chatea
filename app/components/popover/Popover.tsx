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

    return (
        <div
            className={`
            ${styles.popoverContainer}
            ${popoverContainerClass}
            `}
        >
            <button
                aria-label={anchorButtonAriaLabel}
                title={anchorButtonTitle}
                popoverTarget={id}
                className={anchorButtonClass ?? styles.anchor}
                style={{
                    anchorName: `--${id}`,
                }}
                // style={{
                //     anchorName,
                // }}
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
                    positionAnchor: id,
                }}
                // style={{
                //     positionAnchor: anchorName,
                // }}
            >
                {children}
            </div>
        </div>
    );
}
