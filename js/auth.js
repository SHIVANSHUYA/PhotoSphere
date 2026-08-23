import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    updateProfile
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

import {
    ref,
    set
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-database.js";

import {
    auth,
    db
} from "./firebase.js";


// ========================================
// LOGIN / SIGNUP ELEMENTS
// ========================================

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const loginMessage = document.getElementById("loginMessage");
const signupMessage = document.getElementById("signupMessage");


// ========================================
// LOGIN
// ========================================

if (loginForm) {

    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const email =
            document.getElementById("loginEmail").value.trim();

        const password =
            document.getElementById("loginPassword").value;


        loginMessage.textContent = "Logging in...";


        try {

            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );


            loginMessage.textContent =
                "Login successful. Redirecting...";


            window.location.href = "app.html";


        } catch (error) {

            console.error(error);

            loginMessage.textContent =
                getFirebaseError(error);

        }

    });

}


// ========================================
// SIGNUP
// ========================================

if (signupForm) {

    signupForm.addEventListener("submit", async (event) => {

        event.preventDefault();


        const username =
            document
                .getElementById("signupUsername")
                .value
                .trim();


        const email =
            document
                .getElementById("signupEmail")
                .value
                .trim();


        const password =
            document
                .getElementById("signupPassword")
                .value;


        const confirmPassword =
            document
                .getElementById("confirmPassword")
                .value;


        // ========================================
        // VALIDATION
        // ========================================

        if (username.length < 3) {

            signupMessage.textContent =
                "Username must contain at least 3 characters.";

            return;

        }


        if (password !== confirmPassword) {

            signupMessage.textContent =
                "Passwords do not match.";

            return;

        }


        signupMessage.textContent =
            "Creating account...";


        try {

            // ========================================
            // CREATE FIREBASE AUTH ACCOUNT
            // ========================================

            const userCredential =
                await createUserWithEmailAndPassword(
                    auth,
                    email,
                    password
                );


            const user =
                userCredential.user;


            // ========================================
            // SAVE CUSTOM USERNAME TO AUTH
            // ========================================

            await updateProfile(user, {
                displayName: username
            });


            // ========================================
            // SAVE USER TO REALTIME DATABASE
            // ========================================

            await set(
                ref(db, `users/${user.uid}`),
                {
                    username: username,
                    email: email,
                    createdAt: Date.now()
                }
            );


            // ========================================
            // SUCCESS
            // ========================================

            signupMessage.textContent =
                "Account created successfully!";


            setTimeout(() => {

                window.location.href = "app.html";

            }, 500);


        } catch (error) {

            console.error(
                "Signup error:",
                error
            );


            signupMessage.textContent =
                getFirebaseError(error);

        }

    });

}


// ========================================
// FIREBASE ERROR HANDLER
// ========================================

function getFirebaseError(error) {

    switch (error.code) {

        case "auth/invalid-email":
            return "Please enter a valid email.";

        case "auth/invalid-credential":
            return "Incorrect email or password.";

        case "auth/email-already-in-use":
            return "An account already exists with this email.";

        case "auth/weak-password":
            return "Password must be at least 6 characters.";

        case "auth/user-not-found":
            return "No account found with this email.";

        case "auth/network-request-failed":
            return "Network error. Please try again.";

        case "auth/too-many-requests":
            return "Too many attempts. Please try again later.";

        default:
            return error.message ||
                "Something went wrong. Please try again.";

    }

}
