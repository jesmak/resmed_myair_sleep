/** Formatters, each made once and kept, as making one takes far longer than using it and a calendar needs hundreds of dates. */
const dates = new Map<string, Intl.DateTimeFormat>();
const numbers = new Map<string, Intl.NumberFormat>();

type Locale = string | string[] | undefined;

export function dateFormat(locale: Locale, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
    const key = JSON.stringify([locale, options]);
    let format = dates.get(key);
    if (!format) {
        format = new Intl.DateTimeFormat(locale, options);
        dates.set(key, format);
    }
    return format;
}

export function numberFormat(locale: Locale, options: Intl.NumberFormatOptions): Intl.NumberFormat {
    const key = JSON.stringify([locale, options]);
    let format = numbers.get(key);
    if (!format) {
        format = new Intl.NumberFormat(locale, options);
        numbers.set(key, format);
    }
    return format;
}
