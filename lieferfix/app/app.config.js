export default {
  expo: {
    name: "LieferFix",
    slug: "lieferfix",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    splash: {
      backgroundColor: "#FF4500"
    },
    assetBundlePatterns: ["**/*"],
    ios: {
      supportsTablet: true,
      bundleIdentifier: "de.lieferfix.app"
    },
    android: {
      adaptiveIcon: {
        backgroundColor: "#FF4500"
      },
      package: "de.lieferfix.app",
      permissions: ["ACCESS_FINE_LOCATION", "ACCESS_COARSE_LOCATION", "NOTIFICATIONS"]
    },
    plugins: [
      "expo-router",
      ["expo-location", { locationAlwaysAndWhenInUsePermission: "LieferFix benötigt deinen Standort für die Lieferung." }],
      ["expo-notifications", { sounds: [] }]
    ],
    experiments: { typedRoutes: true }
  }
};
