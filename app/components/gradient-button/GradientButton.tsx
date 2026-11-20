import classes from "~/css/classes.module.css";
import styles from "./GradientButton.module.css";

interface GradientButtonProps {
    className?: string;
    glow?: boolean;
    type: "submit" | "button";
    children: string;
}

export default function GradientButton({
    className,
    glow = false,
    type,
    children,
}: GradientButtonProps) {
    return (
        <div
            className={`
                ${className ?? ""}
                ${classes.flexRow}
                ${styles.buttonWrapper}
            `}
        >
            <button
                type={type}
                className={`
                ${styles.button}
                ${classes.outline1}
                `}
            >
                {children}
            </button>
            {glow && <div className={styles.glow}></div>}
        </div>
    );
}
