// Default privileged accounts are not provisioned automatically.
// Migrate and provision unique, bcrypt-hashed administrator credentials in the private account store.
module.exports = async function createAdminAccount() {
    throw new Error("Automatic admin provisioning is disabled.");
};
