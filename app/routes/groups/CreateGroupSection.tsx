import { Form } from "react-router";
import styles from "./Groups.module.css";

interface CreateGroupSectionProps {}

export default function CreateGroupSection({}: CreateGroupSectionProps) {
    return (
        <section className={styles.createGroupSection}>
            <h2>Create a group conversation</h2>
            <Form method="post">
                <input
                    type="hidden"
                    name="intent"
                    value="create-group"
                />
                <input
                    type="text"
                    name="title"
                />
                <input
                    type="text"
                    name="description"
                />
                <button type="submit">Create</button>
            </Form>
        </section>
    );
}
