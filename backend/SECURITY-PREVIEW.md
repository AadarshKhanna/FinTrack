# FinTrack request-scoped authorization preview

This branch is a security remediation draft, not a production deployment. Keep the existing production deployment and backup branches unchanged.

## Before running an isolated synthetic test
- Configure a new, randomly generated JWT_SECRET (at least 32 characters). Do not reuse any existing exposed signing secret. The API rejects tokens without the FinTrack issuer/audience and expiration.
- Provide MONGODB_URI for a disposable database only. Never use the production database.
- Set FINTRACK_USERS_FILE and FINTRACK_PROFILES_FILE to existing private JSON files **outside** the repository. Start with [] and {} respectively. In the synthetic fixture, use unique positive integer user IDs, unique emails, bcrypt-hashed passwords and the roles customer, admin, fd_admin or loan_admin. Replace old default admin credentials with unique ones. Existing sessions must be revoked.
- The security branch ignores the ordinary production frontend API URL. Configure REACT_APP_SECURITY_PREVIEW_API_URL only with an isolated HTTPS synthetic test backend. Do not connect the preview to real financial records.

## Behavior of this patch
- All portfolio and stock chatbot requests use the verified per-request identity; the former email setter validates authentication without changing server state.
- Stock CRUD and portfolio chats require the customer role. Bond admin functions require admin; bond purchases are scoped to the verified customer account. FD and loan mutations/listing privileges are restricted by role.
- FD buy/sell, email delivery and password recovery fail closed rather than trusting client-supplied identities or claiming success. Loan UI estimates only and cannot self-approve a customer's loan.
- Account responses do not expose password hashes; sign-up hashes passwords and rejects duplicate email. Account and profile data are external private files; no access to the tracked legacy data is required.

## Release blockers
- Migrate user accounts and profiles privately, enforce a unique email database index and replace file storage with transactional durable storage before multi-instance deployment. Check ownership on migrated portfolio records and avoid reassigning stale emails. Rotate any credentials committed to the repository and remove private historical data only after coordinating with the owner.
- Design a rate-limited password recovery flow with a verified, expiring and single-use challenge; do not re-enable the old reset route.
- Create an owner-linked FD ledger, safe loan application/approval state transitions, and transaction validation with concurrency/audit tests. Keep funds movement and email disabled until integrations are verified.
- Run integration tests with two synthetic customer identities and each admin role. Verify missing/invalid/expired tokens return 401, wrong roles return 403, and changing a client-supplied identity cannot access a second user's portfolio or profile. Ensure admin responses never expose account passwords.
- Harden CORS, rate limiting, account/session revocation, input validation, database uniqueness, and safe logging before public deployment. No live backend configuration or financial data access is authorized by this branch.
