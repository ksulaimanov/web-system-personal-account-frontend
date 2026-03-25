export const cleanPhone = (phone: string): string => {
    return phone.replace(/\D/g, '');
};

const isNurTelecomCode = (code: number): boolean => {
    return (code >= 500 && code <= 509) || (code >= 700 && code <= 709);
};

export const extractLocalKgPhone = (phone: string): string => {
    const cleaned = cleanPhone(phone);

    if (cleaned.startsWith('996')) {
        return cleaned.slice(3, 12);
    }

    return cleaned.slice(0, 9);
};

export const formatLocalKgPhone = (digits: string): string => {
    const normalized = extractLocalKgPhone(digits);
    const match = normalized.match(/^(\d{0,3})(\d{0,2})(\d{0,2})(\d{0,2})$/);

    if (!match) return normalized;

    const [, d1, d2, d3, d4] = match;

    return [d1, d2, d3, d4].filter(Boolean).join(' ');
};

export const normalizeKgPhone = (digits: string): string => {
    const local = extractLocalKgPhone(digits);
    return local.length > 0 ? `+996${local}` : '';
};

export const formatFullKgPhone = (digits: string): string => {
    const local = extractLocalKgPhone(digits);
    const formattedLocal = formatLocalKgPhone(local);
    return formattedLocal ? `+996 ${formattedLocal}` : '+996';
};

export const hasSupportedKgOperatorCode = (digits: string): boolean => {
    const local = extractLocalKgPhone(digits);

    if (local.length < 3) {
        return false;
    }

    const operatorCode = Number(local.slice(0, 3));
    return Number.isInteger(operatorCode) && isNurTelecomCode(operatorCode);
};

export const getKgPhoneValidationError = (digits: string): string => {
    const local = extractLocalKgPhone(digits);

    if (!local) {
        return '';
    }

    if (local.length < 9) {
        return 'Введите корректный номер телефона';
    }

    if (!hasSupportedKgOperatorCode(local)) {
        return 'Поддерживаются только номера NurTelecom с кодом 500-509 или 700-709';
    }

    return '';
};

export const isValidKgPhone = (digits: string): boolean => {
    const local = extractLocalKgPhone(digits);
    return local.length === 9 && hasSupportedKgOperatorCode(local);
};