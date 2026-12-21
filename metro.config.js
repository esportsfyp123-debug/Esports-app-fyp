const { getDefaultConfig } = require("expo/metro-config");
const path = require("node:path");
const config = getDefaultConfig(__dirname);
// This checkout may sit inside a second Expo app. Resolve only its own dependencies.
config.watchFolders = [];
config.resolver.nodeModulesPaths = [path.join(__dirname, "node_modules")];
config.resolver.resolveRequest = (context, name, platform) => {
  const result = context.resolveRequest(context, name, platform);
  const files =
    result.type === "assetFiles"
      ? result.filePaths
      : result.type === "sourceFile"
        ? [result.filePath]
        : [];
  for (const file of files) {
    const relative = path.relative(__dirname, file);
    if (relative.startsWith(".." + path.sep) || path.isAbsolute(relative))
      throw Error("Module resolved outside the FYP checkout: " + name);
  }
  return result;
};
module.exports = config;
