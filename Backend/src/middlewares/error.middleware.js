import multer from "multer";

// Turns errors into the same { message } answers as the rest of the API
export const handleError = (error, _req, res, _next) => {
    if (error instanceof multer.MulterError) {
        const message = error.code === "LIMIT_FILE_SIZE" ? "Each photo must be smaller than 5 MB" : "Too many photos"
        return res.status(400).json({ message, success: false })
    }

    // Someone else changed the same record between our read and save
    if (error.name === "VersionError") {
        return res.status(409).json({ message: "This was changed somewhere else. Refresh and try again.", success: false })
    }

    if (error.name === "CastError" || error.name === "ValidationError") {
        return res.status(400).json({ message: "Some of the details are not valid", success: false })
    }

    if (error.type === "entity.parse.failed") {
        return res.status(400).json({ message: "The request is not valid JSON", success: false })
    }

    if (error.status >= 400 && error.status < 500) {
        return res.status(error.status).json({ message: error.message, success: false })
    }

    console.error(error)
    return res.status(500).json({ message: "Server error", success: false })
}
