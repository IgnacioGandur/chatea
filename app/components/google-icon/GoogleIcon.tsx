import styles from "./GoogleIcon.module.css";
import type { MaterialSymbol } from "material-symbols";

interface GoogleIconProps {
    ariaHidden?: boolean;
    ariaLabel?: string;
    title?: string;
    className?: string;
    icon: MaterialSymbol;
}

export function GoogleIcon({
    ariaHidden = true,
    ariaLabel,
    title,
    className,
    icon,
}: GoogleIconProps) {
    return (
        <span
            translate="no"
            aria-hidden={ariaHidden}
            aria-label={ariaLabel}
            title={title}
            className={`
            ${className ?? ""}
            ${styles.googleIcon}
            notranslate
            material-symbols-rounded
            `}
        >
            {icon}
        </span>
    );
}
