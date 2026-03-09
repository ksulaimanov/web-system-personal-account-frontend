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