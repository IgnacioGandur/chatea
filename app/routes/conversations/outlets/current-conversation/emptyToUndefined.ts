export function emptyToUndefined(value: unknown) {
    return value === "" || (value instanceof File && value.size === 0)
        ? undefined
        : value;
}
