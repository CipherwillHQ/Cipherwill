// Initializes Firebase authentication for browsers and the native WebView.
// Owns the Firebase project configuration.
// Does not render authentication screens or pass tokens through URLs.
import { initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_KEY,
  // Same-origin auth domain so redirect sign-in storage stays first-party in
  // browsers that block third-party storage; /__/auth/* is proxied to the
  // Firebase handler in next.config.js (Firebase redirect best practices).
  authDomain: typeof window !== "undefined" ? window.location.hostname : "www.cipherwill.com",
  projectId: "project-cipherwill",
  storageBucket: "project-cipherwill.appspot.com",
  messagingSenderId: "200526322095",
  appId: "1:200526322095:web:adedd3c4f769d6d9a3775a",
  measurementId: "G-HET0PM9EPK",
};

const app = initializeApp(firebaseConfig, "project-cipherwill");

export const authApp = getAuth(app);

const authEmulatorUrl = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_URL;
if (authEmulatorUrl && !authApp.emulatorConfig) {
  connectAuthEmulator(authApp, authEmulatorUrl, { disableWarnings: true });
}

export const privateRoutes = [
  "/app",
  "/executor",
];
