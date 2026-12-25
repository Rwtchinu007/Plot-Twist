// Sends one test email: npm run test:email -- you@example.com
import { checkMailAccount, isMailSetUp, sendTestMail } from "../src/services/mail.service.js";

const to = process.argv[ 2 ];

if (!to) {
    console.log("Add an address: npm run test:email -- you@example.com");
} else if (!isMailSetUp) {
    console.log("Fill in BREVO_API_KEY and MAIL_FROM, or SMTP_HOST, SMTP_USER and SMTP_PASS, in Backend/.env first.");
} else {
    try {
        await checkMailAccount();
        await sendTestMail(to);
        console.log(`Sent. Look in the inbox of ${to}, and in the spam folder.`);
    } catch (error) {
        console.error("This did not work:", error.message);
        if (error.code === "EAUTH") console.error("The email or password is wrong. Gmail needs an app password, not your normal one.");
    }
}
