export const sendEmailOtp = async (phone: string, email: string) => {

    console.log("OTP request", { phone, email })

    await new Promise((resolve) => setTimeout(resolve, 1000))

    return {
        status: "ok"
    }
}
export const getLoginMethods = async (phone: string) => {

    console.log("getLoginMethods", { phone })

    await new Promise((resolve) => setTimeout(resolve, 800))

    return {
        telegramSubscribed: true,
        hasPassword: true,
    }
}

export const sendOtp = async (phone: string, channel: 'email' | 'telegram') => {

    console.log("sendOtp", { phone, channel })

    await new Promise((resolve) => setTimeout(resolve, 1000))

    return {
        resendAfter: 60,
    }
}