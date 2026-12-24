import mongoose from "mongoose";
import { getTestDatabase } from "./testDatabase.js";

// Starts and ends every run with an empty test database
async function clear() {
    const connection = await mongoose.createConnection(getTestDatabase()).asPromise();
    if (!connection.db.databaseName.endsWith("_test")) throw new Error("Not a test database");
    await connection.dropDatabase();
    await connection.close();
}

export async function setup() {
    await clear();
}

export async function teardown() {
    await clear();
}
