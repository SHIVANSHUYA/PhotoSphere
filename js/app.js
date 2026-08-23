import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

import {
    auth
} from "./firebase.js";


// ========================================
// ELEMENTS
// ========================================

const navItems =
    document.querySelectorAll(".nav-item");

const sections = {

    photos:
        document.getElementById("photosSection"),

    upload:
        document.getElementById("uploadSection"),

    past:
        document.getElementById("pastSection"),

    metadata:
        document.getElementById("metadataSection")

};


const pageTitle =
    document.getElementById("pageTitle");

const pageDescription =
    document.getElementById("pageDescription");

const usernameElement =
    document.getElementById("username");

const emailElement =
    document.getElementById("userEmail");

const logoutBtn =
    document.getElementById("logoutBtn");


// ========================================
// SECTION INFORMATION
// ========================================

const sectionInfo = {

    photos: {
        title: "Photos",
        description: "Your shared memories"
    },

    upload: {
        title: "Upload",
        description: "Share a new memory"
    },

    past: {
        title: "Past Photos",
        description: "Browse your previous uploads"
    },

    metadata: {
        title: "Metadata",
        description: "Information about your photos"
    }

};


// ========================================
// NAVIGATION
// ========================================

navItems.forEach((item) => {

    item.addEventListener("click", () => {

        const selectedSection =
            item.dataset.section;


        // Remove active state

        navItems.forEach((navItem) => {

            navItem.classList.remove("active");

        });


        // Activate selected item

        item.classList.add("active");


        // Hide sections

        Object.values(sections).forEach((section) => {

            section.hidden = true;

        });


        // Show selected section

        sections[selectedSection].hidden = false;


        // Update header

        pageTitle.textContent =
            sectionInfo[selectedSection].title;

        pageDescription.textContent =
            sectionInfo[selectedSection].description;

    });

});


// ========================================
// AUTH STATE
// ========================================

onAuthStateChanged(auth, (user) => {

    if (!user) {

        // Not logged in

        window.location.href = "login.html";

        return;

    }


    // User is logged in

    const username =
        user.displayName || "User";

    const email =
        user.email || "";


    usernameElement.textContent =
        username;

    emailElement.textContent =
        email;


    // Set avatar

    const avatar =
        document.querySelector(".user-avatar");

    if (avatar) {

        avatar.textContent =
            username.charAt(0).toUpperCase();

    }

});


// ========================================
// LOGOUT
// ========================================

logoutBtn.addEventListener("click", async () => {

    try {

        await signOut(auth);

        window.location.href = "login.html";

    } catch (error) {

        console.error(
            "Logout failed:",
            error
        );

    }

});
