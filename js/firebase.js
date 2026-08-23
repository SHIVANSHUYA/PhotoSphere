import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { 
    getAuth 
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

import {
    getDatabase
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-database.js";


// ========================================
// FIREBASE CONFIGURATION
// ========================================

const firebaseConfig = {

    apiKey: "%FIREBASE_API_KEY%",
    authDomain: "%FIREBASE_AUTH_DOMAIN%",
    databaseURL: "%FIREBASE_DATABASE_URL%",
    projectId: "%FIREBASE_PROJECT_ID%",
    storageBucket: "%FIREBASE_STORAGE_BUCKET%",
    messagingSenderId: "%FIREBASE_MESSAGING_SENDER_ID%",
    appId: "%FIREBASE_APP_ID%"

};


// ========================================
// INITIALIZE FIREBASE
// ========================================

const app = initializeApp(firebaseConfig);


// ========================================
// SERVICES
// ========================================

const auth = getAuth(app);

const db = getDatabase(app);


// ========================================
// EXPORT
// ========================================

export {
    app,
    auth,
    db
};
