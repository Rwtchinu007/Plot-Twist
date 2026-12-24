import dotenv from "dotenv";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import { checkMailAccount, isMailSetUp } from "./src/services/mail.service.js";

dotenv.config();

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server listening on port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error.message);
        process.exit(1);
    }

    // The shop also runs without email, so a problem here is only reported
    if (!isMailSetUp) return console.log("Email: not set up, messages are shown here");
    checkMailAccount()
        .then(() => console.log("Email: ready"))
        .catch(error => console.error("Email: could not sign in to the account.", error.message));
};

startServer();
