const { execSync } = require("child_process");

module.exports = async function globalSetup() {
  // Reset the demo dataset so the browser tests start from a known state.
  execSync("npm run test:e2e:prepare", {
    stdio: "inherit",
  });
};
