import axios from "axios";

const authApiInstance = axios.create({
    baseURL: "/api/auth",
    withCredentials: true,
})


export async function register({ email, contact, password, fullname, isSeller }) {

    const response = await authApiInstance.post("/register", {
        email,
        contact,
        password,
        fullname,
        isSeller
    })
    return response.data
}

export async function login({ email, password, remember }) {
    const response = await authApiInstance.post("/login", {
        email, password, remember
    })

    return response.data
}

export async function logout() {
    // "keepalive" lets the browser finish this even when the page is closed right after pressing logout
    const response = await fetch("/api/auth/logout", { method: "POST", credentials: "include", keepalive: true })
    if (!response.ok) throw new Error("Logout failed")
}

export async function forgotPassword(email) {
    const response = await authApiInstance.post("/password/forgot", { email })

    return response.data
}

export async function verifyEmail(token) {
    const response = await authApiInstance.post("/email/verify", { token })

    return response.data
}

export async function resetPassword({ token, newPassword }) {
    const response = await authApiInstance.post("/password/reset", { token, newPassword })

    return response.data
}

export async function getMe() {
    const response = await authApiInstance.get("/me")

    return response.data
}