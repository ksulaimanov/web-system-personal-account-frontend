export const sendEmailOtp = async (phone: string, email: string) => {

    console.log("OTP request", { phone, email })

    await new Promise((resolve) => setTimeout(resolve, 1000))

    return {
        status: "ok"
    }
}