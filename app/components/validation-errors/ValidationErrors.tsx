import classes from "~/css/classes.module.css";
import styles from "./ValidationErrors.module.css";
import type { $ZodIssue } from "zod/v4/core";

interface ValidationErrorsProps {
    roundBorders?: boolean;
    className?: string;
    title: string;
    errors: $ZodIssue[];
}

export default function ValidationErrors({
    roundBorders = false,
    className,
    title,
    errors,
}: ValidationErrorsProps) {
    return (
        <section
            className={[
                className ?? "",
                roundBorders ? styles.roundBorders : "",
                classes.flexColumn,
                styles.validationErrors,
            ].join(" ")}
        >
            <h3 className={styles.title}>{title}</h3>
            {errors && errors.length > 0 ? (
                <ul className={styles.errors}>
                    {errors.map((e, i) => {
                        return (
                            <li key={i} className={styles.error}>
                                {e.message}
                            </li>
                        );
                    })}
                </ul>
            ) : null}
        </section>
    );
}
