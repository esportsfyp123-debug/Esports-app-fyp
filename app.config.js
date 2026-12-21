const fs = require("node:fs");
const path = require("node:path");
const { settings } = require("./deployment.cjs");
module.exports = ({ config }) => {
  const file = path.join(__dirname, ".approved-dev");
  const name = fs.existsSync(file) && fs.readFileSync(file, "utf8").trim();
  // Some Expo commands load the dynamic config before dotenv. Keep process overrides subject to the same pin checks.
  const local = path.join(__dirname, ".env.local");
  const env =
    name && fs.existsSync(local)
      ? {
          ...require("node:util").parseEnv(fs.readFileSync(local, "utf8")),
          ...process.env,
        }
      : process.env;
  return {
    ...config,
    extra: {
      ...config.extra,
      backend: name ? settings(env, name) : null,
    },
  };
};
