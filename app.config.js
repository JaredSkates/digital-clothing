const appJson = require("./app.json");
const appOrigin = process.env.EXPO_PUBLIC_APP_ORIGIN;

module.exports = {
  ...appJson,
  expo: {
    ...appJson.expo,
    plugins: appJson.expo.plugins.map((plugin) =>
      plugin === "expo-router" && appOrigin
        ? ["expo-router", { origin: appOrigin }]
        : plugin,
    ),
  },
};
