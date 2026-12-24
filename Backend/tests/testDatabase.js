import dotenv from "dotenv";

// Tests never touch the real shop. They use TEST_MONGO_URI, or a separate database on the same server.
export function getTestDatabase(name = "plot_twist_test") {
    dotenv.config({ quiet: true });
    const uri = process.env.TEST_MONGO_URI || process.env.MONGO_URI;
    if (!uri) throw new Error("Set TEST_MONGO_URI to run the tests");

    const url = new URL(uri);
    if (!process.env.TEST_MONGO_URI) url.pathname = `/${name}`;
    if (!url.pathname.endsWith("_test")) throw new Error("The name of the test database must end with _test");
    return url.toString();
}
