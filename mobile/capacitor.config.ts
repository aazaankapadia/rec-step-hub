import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.recandstep.hub",
  appName: "REC And STEP",
  webDir: "www",
  server: {
    url: "https://rec-step-hub.netlify.app",
    androidScheme: "https",
    allowNavigation: ["rec-step-hub.netlify.app"],
  },
  android: {
    backgroundColor: "#F7F3EC",
  },
  ios: {
    backgroundColor: "#F7F3EC",
    contentInset: "automatic",
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      launchShowDuration: 600,
      backgroundColor: "#F7F3EC",
      showSpinner: false,
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#F7F3EC",
    },
  },
};

export default config;
