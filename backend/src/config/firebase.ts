
import "dotenv/config";

import { resolve } from "node:path";

import {
  cert,
  getApp,
  getApps,
  initializeApp
} from "firebase-admin/app";

import { getFirestore } from "firebase-admin/firestore";
import { getDatabase } from "firebase-admin/database";

// Read Firebase configuration from environment variables.
const projectId = process.env.FIREBASE_PROJECT_ID;
const databaseURL = process.env.FIREBASE_DATABASE_URL;
const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

if (!projectId || !databaseURL || !serviceAccountPath) {
  throw new Error(
    "Missing Firebase configuration. Check your backend .env file."
  );
}

// Resolve the service account file path.
const credentialPath = resolve(process.cwd(), serviceAccountPath);

// Initialize Firebase Admin only once.
const firebaseApp = getApps().length
  ? getApp()
  : initializeApp({
      credential: cert(credentialPath),
      projectId,
      databaseURL
    });

// Initialize Firebase services.
export const firestore = getFirestore(firebaseApp);

export const realtimeDatabase = getDatabase(firebaseApp);

export default firebaseApp;
console.log("Firebase environment check:", {
  projectIdLoaded: Boolean(process.env.FIREBASE_PROJECT_ID),
  databaseURLLoaded: Boolean(process.env.FIREBASE_DATABASE_URL),
  serviceAccountPathLoaded: Boolean(
    process.env.FIREBASE_SERVICE_ACCOUNT_PATH
  )
});