export const normalizeEmail = (email: string): string => {

    const trimmed = email.trim()

    const atIndex = trimmed.indexOf('@')

    if (atIndex === -1) {
        return trimmed
    }

    const local = trimmed.slice(0, atIndex)
    const domain = trimmed.slice(atIndex + 1).toLowerCase()

    return `${local}@${domain}`
}

export const isValidEmail = (email: string): boolean => {
    const regex =
        /^[a-zA-Z0-9._%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

    return regex.test(email.trim())
}

export const maskEmail = (email: string): string => {

    const [local, domain] = email.split('@')

    if (!local || !domain) {
        return email
    }

    if (local.length <= 2) {
        return `${local[0]}***@${domain}`
    }

    const masked =
        local[0] +
        '*'.repeat(local.length - 2) +
        local[local.length - 1]

    return `${masked}@${domain}`
}