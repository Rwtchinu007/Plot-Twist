import express from "express";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import authRouter from "./routes/auth.routes.js";
import productRouter from "./routes/product.routes.js";
import cartRouter from "./routes/cart.routes.js";
import accountRouter from "./routes/account.routes.js";
import { handleError } from "./middlewares/error.middleware.js";
import cors from "cors";
import compression from "compression";
import helmet from "helmet";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20"
import { config } from "./config/config.js";
import { paymentWebhook } from "./controllers/cart.controller.js";
import { limitAll } from "./middlewares/rateLimit.middleware.js";
import { googleState } from "./services/googleState.service.js";

const app = express();

// The frontend sets its own rules for pages; these headers protect the API answers
app.use(helmet());
app.set("trust proxy", config.TRUST_PROXY);
if (config.NODE_ENV !== "test") app.use(morgan("dev"));
app.use(compression());

// The signature is made over the exact bytes, so this has to come before the JSON is parsed
app.post("/api/payments/webhook", express.raw({ type: "application/json" }), paymentWebhook);

app.use("/api", limitAll);
app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: config.FRONTEND_URL,
    methods: [ "GET", "POST", "PUT", "PATCH", "DELETE" ],
    credentials: true
}))


app.use(passport.initialize());

passport.use(new GoogleStrategy({
    clientID: config.GOOGLE_CLIENT_ID,
    clientSecret: config.GOOGLE_CLIENT_SECRET,
    callbackURL: "/api/auth/google/callback",
    store: googleState
}, (accessToken, refreshToken, profile, done) => {
    return done(null, profile);
}))

app.get("/", (_req, res) => {
    res.status(200).json({ message: "Server is running" });
});

app.use("/api/auth", authRouter);
app.use("/api/products", productRouter);
app.use("/api/cart", cartRouter);
app.use("/api/account", accountRouter);

app.use("/api", (_req, res) => {
    res.status(404).json({ message: "This address does not exist", success: false });
});

app.use(handleError);

export default app;
