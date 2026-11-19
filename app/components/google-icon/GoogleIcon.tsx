import styles from "./GoogleIcon.module.css";
import type { MaterialSymbol } from "material-symbols";

interface GoogleIconProps {
    className?: string;
    icon: MaterialSymbol;
}

export function GoogleIcon({ className, icon }: GoogleIconProps) {
    return (
        <span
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
