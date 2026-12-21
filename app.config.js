const fs = require("node:fs");
const path = require("node:path");
const { settings } = require("./deployment.cjs");
module.exports = ({ config }) => {
  const file = path.join(__dirname, ".approved-dev");
  const name = fs.existsSync(file) && fs.readFileSync(file, "utf8").trim();
  return {
    ...config,
    extra: {
      ...config.extra,
      backend: name ? settings(process.env, name) : null,
    },
  };
};
