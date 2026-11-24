import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import { useFetcher } from "react-router";
import styles from "./MessageForm.module.css";

export default function MessageForm() {
    const fetcher = useFetcher();

    return (
        <fetcher.Form method="post" className={styles.messageForm}>
            <input type="text" name="message" id="message" />
            <button type="submit">
                <GoogleIcon icon="send" className={styles.icon} />
            </button>
        </fetcher.Form>
    );
}
