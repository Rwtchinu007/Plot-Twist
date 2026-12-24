import multer from "multer";

const allowedTypes = [ "image/jpeg", "image/png", "image/webp", "image/avif" ]

const reject = () => Object.assign(new Error("Photos must be JPG, PNG, WebP or AVIF"), { status: 400 })

// Keeps photos in memory until they are sent to storage
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024, // 5 MB
        files: 70 // ten colors with seven photos each
    },
    fileFilter: (_req, file, done) => allowedTypes.includes(file.mimetype) ? done(null, true) : done(reject())
})

// The type above is only what the browser says. The first bytes show what the file really is
function isPhoto({ buffer }) {
    const text = (from, to) => buffer.toString("latin1", from, to)
    return buffer.subarray(0, 3).equals(Buffer.from([ 0xff, 0xd8, 0xff ])) // JPG
        || text(1, 4) === "PNG"
        || (text(0, 4) === "RIFF" && text(8, 12) === "WEBP")
        || (text(4, 8) === "ftyp" && /^avi[fs]$/.test(text(8, 12)))
}

function checkPhotos(req, _res, next) {
    const files = req.file ? [ req.file ] : req.files || []
    next(files.every(isPhoto) ? undefined : reject())
}

export const uploadPhoto = (field) => [ upload.single(field), checkPhotos ]
export const uploadPhotos = (field, max) => [ upload.array(field, max), checkPhotos ]
export const uploadAnyPhotos = () => [ upload.any(), checkPhotos ]
