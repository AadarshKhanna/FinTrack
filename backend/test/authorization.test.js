const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function load(file, dependencies) {
    const source = fs.readFileSync(path.join(__dirname, "..", file), "utf8");
    const module = { exports: {} };
    const requireMock = name => {
        if (!(name in dependencies)) throw new Error("Unexpected dependency: " + name);
        return dependencies[name];
    };
    vm.runInNewContext(source, { module, exports: module.exports, require: requireMock, console }, { filename: file });
    return module.exports;
}

const accounts = [
    { id: 1, email: "one@example.test", role: "customer" },
    { id: 2, email: "two@example.test", role: "customer" },
    { id: 3, email: "admin@example.test", role: "admin" },
];
const verifier = {
    verify(token, secret, options) {
        assert.equal(options.algorithms[0], "HS256");
        assert.equal(options.issuer, "fintrack");
        const found = accounts[Number(token) - 1];
        if (!found || token === "expired") throw Error("invalid");
        return { ...found, exp: 9999999999 };
    },
};
const auth = load("utils/authMiddleware.js", {
    jsonwebtoken: verifier,
    "../configuration/jwtConfig": { secretKey: "fixture", verifyOptions: { algorithms: ["HS256"], issuer: "fintrack" } },
    "./privateStore": { readAccounts: () => accounts },
});
function response() {
    return {
        code: 200, body: null,
        status(code) { this.code = code; return this; },
        json(body) { this.body = body; return this; },
        send(body) { this.body = body; return this; }
    };
}
function request(authHeader, body) {
    return { header: () => authHeader, body, params: {} };
}
test("missing, malformed, invalid or expired auth is rejected", () => {
    for (const header of [undefined, "not-bearer", "Bearer 999", "Bearer expired"]) {
        const res = response();
        auth.authenticateToken(request(header), res, () => assert.fail("unauthorized next"));
        assert.equal(res.code, 401);
    }
});
test("verified request claims override body identity and role", () => {
    const req = request("Bearer 1", { email: accounts[1].email, role: "admin" });
    auth.authenticateToken(req, response(), () => {});
    assert.equal(req.user.email, accounts[0].email);
    assert.equal(req.user.role, "customer");
    const res = response();
    auth.requireRoles("admin")(req, res, () => assert.fail("unauthorized next"));
    assert.equal(res.code, 403);
    auth.requireRoles("customer")(req, response(), () => {});
});
test("two concurrent portfolio reads remain isolated and ignore body identities", async () => {
    const fixtures = {
        [accounts[0].email]: { stocks: [{ name: "one" }] },
        [accounts[1].email]: { stocks: [{ name: "two" }] }
    };
    const model = { findOne: async ({ email }) => fixtures[email] };
    const controller = load("stocks/stockController.js", {
        "yahoo-finance2": { default: {} },
        "./models/IndianStock": model,
        "./models/USStock": model
    });
    const req1 = request("Bearer 1", { email: accounts[1].email });
    const req2 = request("Bearer 2", { email: accounts[0].email });
    auth.authenticateToken(req1, response(), () => {});
    auth.authenticateToken(req2, response(), () => {});
    const res1 = response(), res2 = response();
    await Promise.all([controller.getIndianStocks(req1, res1), controller.getUSStocks(req2, res2)]);
    assert.equal(res1.body[0].name, "one");
    assert.equal(res2.body[0].name, "two");
    const unauth = response();
    await controller.getIndianStocks(request(), unauth);
    assert.equal(unauth.code, 401);
});
