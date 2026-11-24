import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import type { MaterialSymbol } from "material-symbols";
import styles from "./PillButton.module.css";

interface PillButtonProps {
    buttonAriaLabel: string;
    altButtonClassName?: string;
    buttonTitle: string;
    includeEmptySpace: boolean;
    includeIcon: boolean;
    icon?: MaterialSymbol;
    type: "button" | "submit";
    buttonText: string;
    name?: string;
    value?: string | number;
}

export default function PillButton({
    buttonAriaLabel,
    altButtonClassName,
    buttonTitle,
    includeEmptySpace,
    includeIcon,
    icon,
    type,
    buttonText,
    name,
    value,
}: PillButtonProps) {
    return (
        <button
            name={name}
            value={value}
            aria-label={buttonAriaLabel}
            type={type}
            title={buttonTitle}
            className={`${styles.button} ${altButtonClassName ? altButtonClassName : ""} ${!includeEmptySpace && !includeIcon ? styles.centerButtonContent : ""}`}
        >
            {includeEmptySpace && <div className="empty"></div>}
            {buttonText ? (
                <span className={styles.text}>{buttonText}</span>
            ) : null}
            {includeIcon && <GoogleIcon icon={icon!} className={styles.icon} />}
        </button>
    );
}
