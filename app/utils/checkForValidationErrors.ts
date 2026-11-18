import type { Fetcher } from "react-router";

export function checkForValidationErrors(fetcher: Fetcher<any>): boolean {
    const data = fetcher.data;

    const hasValidationErrors = data?.success === false;
    const validationErrorMessagee = data?.message;
    const validationErrors = data?.errors;

    const showValidationErrors =
        hasValidationErrors && validationErrorMessagee && validationErrors;

    return !!showValidationErrors;
}
