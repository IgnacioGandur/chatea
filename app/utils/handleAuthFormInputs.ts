import type { ChangeEvent, Dispatch, SetStateAction } from "react";

export type HandleAuthFormInputs = typeof handleAuthFormInputs;

export function handleAuthFormInputs<T extends Record<string, string>>(
    e: ChangeEvent<HTMLInputElement>,
    setterFunction: Dispatch<SetStateAction<T>>,
) {
    setterFunction((prevInputs) => ({
        ...prevInputs,
        [e.target.name]: e.target.value,
    }));
}
