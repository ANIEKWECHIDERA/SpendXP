import { applicationDefault, cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { logger } from "./logger.js";

const getServiceAccountFromJsonEnv = () => {
  const rawJson = process.env.FIREBASE_ADMIN_SERVICE_ACCOUNT_JSON;
  if (!rawJson) return null;

  try {
    const parsed = JSON.parse(rawJson);
    if (
      !parsed.project_id ||
      !parsed.client_email ||
      !parsed.private_key
    ) {
      logger.warn(
        "FIREBASE_ADMIN_SERVICE_ACCOUNT_JSON is set but missing required Firebase fields."
      );
      return null;
    }

    return {
      projectId: parsed.project_id,
      clientEmail: parsed.client_email,
      privateKey: parsed.private_key.replace(/\\n/g, "\n"),
    };
  } catch (error) {
    logger.warn("Failed to parse FIREBASE_ADMIN_SERVICE_ACCOUNT_JSON.", {
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
};

const getServiceAccount = () => {
  const jsonServiceAccount = getServiceAccountFromJsonEnv();
  if (jsonServiceAccount) {
    return jsonServiceAccount;
  }

  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(
    /\\n/g,
    "\n"
  );

  if (!projectId || !clientEmail || !privateKey) {
    return null;
  }

  return {
    projectId,
    clientEmail,
    privateKey,
  };
};

const hasApplicationDefaultCredentials = () =>
  Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS);

export const isFirebaseAdminConfigured = () =>
  Boolean(getServiceAccount()) || hasApplicationDefaultCredentials();

export const getFirebaseAdminStatus = () => {
  const serviceAccount = getServiceAccount();

  return {
    configured: isFirebaseAdminConfigured(),
    initialized: Boolean(adminApp),
    authAvailable: Boolean(adminAuth),
    firestoreAvailable: Boolean(adminDb),
    credentialSource: serviceAccount
      ? "explicit_service_account"
      : hasApplicationDefaultCredentials()
      ? "application_default"
      : "none",
    projectId:
      serviceAccount?.projectId ||
      process.env.FIREBASE_ADMIN_PROJECT_ID ||
      process.env.VITE_FIREBASE_PROJECT_ID ||
      null,
  };
};

const initializeFirebaseAdmin = () => {
  if (!isFirebaseAdminConfigured()) {
    logger.warn(
      "Firebase Admin credentials are not configured. Backend notification scheduler will stay disabled."
    );
    return null;
  }

  if (getApps().length > 0) {
    return getApps()[0];
  }

  const serviceAccount = getServiceAccount();

  if (serviceAccount) {
    logger.info("Initializing Firebase Admin with explicit service account.");
    return initializeApp({
      credential: cert(serviceAccount),
    });
  }

  logger.info("Initializing Firebase Admin with application default credentials.");
  return initializeApp({
    credential: applicationDefault(),
  });
};

const adminApp = initializeFirebaseAdmin();

export const adminAuth = adminApp ? getAuth(adminApp) : null;
export const adminDb = adminApp ? getFirestore(adminApp) : null;
