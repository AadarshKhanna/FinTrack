const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

function privateFile(envName) {
    const value = process.env[envName];
    if (typeof value !== "string" || !path.isAbsolute(value)) throw new Error("Configure " + envName + " as an absolute private path.");
    const absolute = fs.realpathSync(value);
    const repository = fs.realpathSync(path.resolve(__dirname, "../.."));
    if (absolute === repository || absolute.startsWith(repository + path.sep)) throw new Error(envName + " must be outside the repository.");
    return absolute;
}

function readPrivate(envName) {
    return JSON.parse(fs.readFileSync(privateFile(envName), "utf8"));
}

function writePrivate(envName, value) {
    const target = privateFile(envName);
    const temp = target + "." + crypto.randomUUID() + ".tmp";
    try {
        fs.writeFileSync(temp, JSON.stringify(value, null, 2), { mode: 0o600, flag: "wx" });
        fs.renameSync(temp, target);
    } finally {
        if (fs.existsSync(temp)) fs.unlinkSync(temp);
    }
}

function readAccounts() {
    const users = readPrivate("FINTRACK_USERS_FILE");
    if (!Array.isArray(users)) throw new Error("Invalid account store.");
    return users;
}

function writeAccounts(users) {
    writePrivate("FINTRACK_USERS_FILE", users);
}

module.exports = { readPrivate, writePrivate, readAccounts, writeAccounts };
