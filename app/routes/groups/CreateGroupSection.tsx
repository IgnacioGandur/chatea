import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import { useFetcherToast } from "~/hooks/useFetcherToast";
import type { MaterialSymbol } from "material-symbols";
import CustomInput from "~/components/custom-input/CustomInput";
import classes from "~/css/classes.module.css";
import { type FetcherWithComponents } from "react-router";
import styles from "./Groups.module.css";
import Popover from "~/components/popover/Popover";
import { useEffect } from "react";

interface CreateGroupSectionProps {
    fetcher: FetcherWithComponents<any>;
}

export default function CreateGroupSection({
    fetcher,
}: CreateGroupSectionProps) {
    const setToastData = useFetcherToast(fetcher);

    const inputs = [
        {
            id: "title",
            type: "text",
            name: "title",
            placeholder: "You group's title",
            minLength: 3,
            maxLength: 30,
            icon: "title",
            clarification: "Between 3 and 30 characters.",
        },
        {
            id: "description",
            type: "text",
            name: "description",
            placeholder: "What's you group about?",
            minLength: 10,
            maxLength: 100,
            icon: "description",
            clarification: "Between 10 and 100 characters.",
        },
    ];

    useEffect(() => {
        setToastData({
            failMessage: "Something went wrong when creating your group",
            loadingMessage: "Creating group...",
            toastId: "create-group",
        });
    }, [fetcher.data]);

    return (
        <Popover
            key={fetcher.data?.createdAt ?? "Initial"}
            anchorName="--create-group-form"
            popoverTarget="create-group-form"
            buttonContent={<GoogleIcon icon="add" className={styles.icon} />}
            anchorButtonAriaLabel="Create a new group"
            anchorButtonClass={classes.roundDefaultButton}
            altPopoverClass={styles.popoverContentWrapper}
        >
            <section
                className={`
                ${styles.createGroupSection}
                ${classes.flexColumn}
                `}
            >
                <h3>Create group</h3>
                <fetcher.Form
                    method="post"
                    className={`
                    ${styles.form}
                    ${classes.flexColumn}
                    `}
                >
                    <input type="hidden" name="intent" value="create-group" />
                    {inputs.map((i) => {
                        return (
                            <CustomInput
                                key={i.name}
                                className={styles.customInput}
                                type={i.type as "text" | "password"}
                                labelText={i.name}
                                id={i.id}
                                icon={i.icon as MaterialSymbol}
                                placeholder={i.placeholder}
                                required={true}
                                name={i.name}
                                clarification={i.clarification}
                                minLength={i.minLength}
                                maxLength={i.maxLength}
                            />
                        );
                    })}
                    <button
                        className={`
                        ${styles.submitButton}
                        ${classes.flexRowStartCenter}
                        ${classes.outline1}
                        `}
                        type="submit"
                    >
                        <span className={styles.text}>Create</span>
                    </button>
                </fetcher.Form>
            </section>
        </Popover>
    );
}
