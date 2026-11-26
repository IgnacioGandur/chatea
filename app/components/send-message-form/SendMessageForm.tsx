import { type MotionProps, motion } from "motion/react";
import { MoonLoader } from "react-spinners";
import type { ReactNode } from "react";
import CustomInput from "~/components/custom-input/CustomInput";
import classes from "~/css/classes.module.css";
import styles from "./SendMessageForm.module.css";
import { useFetcher, type FetcherWithComponents } from "react-router";
import { AnimatePresence } from "motion/react";

interface SendMessageFormProps {
    isSubmitting?: boolean;
    action?: string;
    altFetcher: FetcherWithComponents<any>;
    children?: ReactNode;
}

export function SendMessageForm({
    isSubmitting,
    action = "",
    altFetcher,
    children,
}: SendMessageFormProps) {
    const fetcher = altFetcher ?? useFetcher();

    const motionProps: MotionProps = {
        initial: {
            opacity: 0,
        },
        animate: {
            opacity: 1,
        },
        exit: {
            opacity: 0,
        },
    };

    return (
        <AnimatePresence mode="wait">
            {isSubmitting ? (
                <motion.div
                    key="loader"
                    {...motionProps}
                    className={`
                    ${styles.loader}
                    ${classes.flexColumnCenter}
                    `}
                >
                    <p className={styles.title}>Sending your message...</p>
                    <MoonLoader size="32px" color="var(--color-main)" />
                </motion.div>
            ) : (
                <motion.div
                    key="form"
                    {...motionProps}
                    className={styles.formWrapper}
                >
                    <fetcher.Form
                        method="post"
                        action={action ?? "/send-message"}
                        className={`
                        ${classes.flexColumn}
                        ${styles.sendMessageForm}
                        `}
                    >
                        {children}
                        <CustomInput
                            type="text"
                            labelText="Send your message"
                            id="message"
                            icon="mail"
                            placeholder="Hi there!"
                            name="message"
                            minLength={1}
                            required
                        />
                        <button
                            className={`
                            ${styles.submitButton}
                            ${classes.outline1}
                            `}
                            type="submit"
                        >
                            Send message
                        </button>
                    </fetcher.Form>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
