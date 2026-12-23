const {
  applicationDefault,
  getApps,
  initializeApp,
  cert,
} = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const path = require("path");
const fs = require("fs");

const projectId = process.env.FIREBASE_PROJECT_ID;

if (!projectId) {
  throw new Error("FIREBASE_PROJECT_ID is not configured");
}

let credential;

const renderSecretPath = "/etc/secrets/serviceAccountKey.json";

if (fs.existsSync(renderSecretPath)) {
  const serviceAccount = require(renderSecretPath);
  credential = cert(serviceAccount);
} else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  credential = applicationDefault();
} else {
  throw new Error("Firebase Admin credentials are not configured");
}

const firebaseApp =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({
        credential,
        projectId,
      });

const firebaseAuth = getAuth(firebaseApp);

module.exports = { firebaseApp, firebaseAuth };
