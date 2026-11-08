import { format, isToday, isYesterday } from "date-fns";

export function formatMessageDate(dateString: string | Date): string {
    const date = new Date(dateString);
    const dateFormat = "MMMM dd, yyyy — EEEE";
    const formattedDate = format(dateString, dateFormat);

    if (isToday(date)) return `Today — ${formattedDate}`;
    if (isYesterday(date)) return `Yesterday — ${formattedDate}`;

    return formattedDate;
}
