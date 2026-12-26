import type { FirebaseOptions } from "firebase/app";

const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

/**
 * Null until the values in .env.local are filled in (see .env.example). They
 * identify the project and are not secret; firestore.rules limits what can be written.
 */
export const firebaseConfig: FirebaseOptions | null =
  apiKey && projectId
    ? {
        apiKey,
        projectId,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      }
    : null;

export const useEmulators =
  process.env.NEXT_PUBLIC_FIREBASE_EMULATORS === "true";
