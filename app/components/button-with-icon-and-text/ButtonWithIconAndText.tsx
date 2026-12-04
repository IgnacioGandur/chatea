import { GoogleIcon } from "../google-icon/GoogleIcon";
import type { MaterialSymbol } from "material-symbols";
import styles from "./ButtonWithIconAndText.module.css";

interface ButtonWithIconAndTextProps {
    icon: MaterialSymbol;
    text: string;
    type?: "submit" | "button";
    className?: string;
    onClick?: () => void;
}

export function ButtonWithIconAndText({
    icon,
    text,
    type = "button",
    className,
    onClick,
}: ButtonWithIconAndTextProps) {
    return (
        <button
            onClick={onClick}
            type={type}
            className={[styles.button, className ?? ""].join(" ")}
        >
            <GoogleIcon icon={icon} className={styles.icon} />
            <div className={styles.separator}></div>
            <span className={styles.text}>{text}</span>
        </button>
    );
}
