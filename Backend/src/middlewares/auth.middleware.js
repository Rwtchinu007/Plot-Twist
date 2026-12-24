import { readSession } from "../services/session.service.js";


export const authenticateUser = async (req, res, next) => {
    const found = req.cookies.token && await readSession(req.cookies.token)

    if (!found) {
        return res.status(401).json({ message: "Unauthorized" })
    }

    req.user = found.user
    req.session = found.session
    next()
}


export const authenticateSeller = [
    authenticateUser,
    (req, res, next) => {
        if (req.user.role !== "seller") {
            return res.status(403).json({ message: "Forbidden" })
        }
        next()
    }
]
