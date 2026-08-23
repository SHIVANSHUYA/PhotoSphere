import {
    ref,
    onValue,
    query,
    orderByChild,
    equalTo,
    get,
    remove,
    update
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-database.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

import {
    auth,
    db
} from "./firebase.js";


// ========================================
// ELEMENTS
// ========================================

const photoGrid =
    document.getElementById("photoGrid");

const pastPhotoGrid =
    document.getElementById("pastPhotoGrid");


// ========================================
// PHOTO CACHE
// ========================================
//
// Keeps metadata in memory so we don't have
// to query RTDB again for basic operations.
//

const photoCache = new Map();


// ========================================
// LOAD ALL PHOTOS
// ========================================
//
// IMPORTANT:
// This reads ONLY /photos.
//
// New records contain:
// username
// userId
// uploadedAt
// fileName
// thumbnailBase64
//
// They do NOT contain imageBase64.
//

function loadPhotos() {

    const photosQuery = query(
        ref(db, "photos"),
        orderByChild("uploadedAt")
    );


    onValue(
        photosQuery,
        (snapshot) => {

            const photos = [];


            snapshot.forEach(
                (childSnapshot) => {

                    const photo = {
                        id: childSnapshot.key,
                        ...childSnapshot.val()
                    };


                    // Cache metadata

                    photoCache.set(
                        photo.id,
                        photo
                    );


                    photos.push(photo);

                }
            );


            // Newest first

            photos.reverse();


            renderPhotos(
                photos,
                photoGrid
            );

        },

        (error) => {

            console.error(
                "Failed to load photos:",
                error
            );

        }
    );

}


// ========================================
// LOAD CURRENT USER'S PHOTOS
// ========================================
//
// Firebase performs the filtering using:
//
// userId == currentUser.uid
//
// instead of downloading all photos and
// filtering them in JavaScript.
//

function loadUserPhotos(user) {

    if (!user) {
        return;
    }


    const userPhotosQuery = query(
        ref(db, "photos"),
        orderByChild("userId"),
        equalTo(user.uid)
    );


    onValue(
        userPhotosQuery,
        (snapshot) => {

            const photos = [];


            snapshot.forEach(
                (childSnapshot) => {

                    const photo = {
                        id: childSnapshot.key,
                        ...childSnapshot.val()
                    };


                    photoCache.set(
                        photo.id,
                        photo
                    );


                    photos.push(photo);

                }
            );


            // Newest first

            photos.sort(
                (a, b) =>
                    (b.uploadedAt || 0) -
                    (a.uploadedAt || 0)
            );


            renderPhotos(
                photos,
                pastPhotoGrid
            );

        },

        (error) => {

            console.error(
                "Failed to load user's photos:",
                error
            );

        }
    );

}


// ========================================
// RENDER PHOTOS
// ========================================

function renderPhotos(
    photos,
    container
) {

    if (!container) {
        return;
    }


    container.innerHTML = "";


    if (photos.length === 0) {
        return;
    }


    photos.forEach(
        (photo) => {

            const card =
                createPhotoCard(photo);


            container.appendChild(card);

        }
    );

}


// ========================================
// CREATE PHOTO CARD
// ========================================

function createPhotoCard(photo) {

    const article =
        document.createElement("article");


    article.className =
        "photo-card";


    const formattedDate =
        formatDate(
            photo.uploadedAt
        );


    const currentUser =
        auth.currentUser;


    const isOwner =
        currentUser &&
        currentUser.uid === photo.userId;


    /*
     * BACKWARD COMPATIBILITY
     *
     * New photos:
     *     thumbnailBase64
     *
     * Old photos:
     *     imageBase64
     *
     * Old photos will still display correctly.
     */

    const previewImage =
        photo.thumbnailBase64 ||
        photo.imageBase64 ||
        "";


    article.innerHTML = `

        <div class="photo-container">

            <img
                src="${previewImage}"
                alt="${escapeHTML(
                    photo.fileName || "Photo"
                )}"
                loading="lazy"
            >

        </div>


        <div class="photo-info">

            <strong class="photo-uploader">
                @${escapeHTML(
                    photo.username || "unknown"
                )}
            </strong>


            <span>
                ${formattedDate}
            </span>


            ${
                isOwner
                    ? `
                        <button
                            class="delete-photo-btn"
                            type="button"
                        >
                            Delete
                        </button>
                    `
                    : ""
            }

        </div>

    `;


    article.dataset.photoId =
        photo.id;


    // ========================================
    // OPEN FULLSCREEN
    // ========================================

    const photoImage =
        article.querySelector(
            ".photo-container img"
        );


    photoImage.addEventListener(
        "click",
        () => {

            openPhotoViewer(photo);

        }
    );


    // ========================================
    // DELETE
    // ========================================

    if (isOwner) {

        const deleteButton =
            article.querySelector(
                ".delete-photo-btn"
            );


        deleteButton.addEventListener(
            "click",
            async (event) => {

                event.stopPropagation();


                const confirmed =
                    confirm(
                        "Are you sure you want to delete this photo?"
                    );


                if (!confirmed) {
                    return;
                }


                await deletePhoto(
                    photo.id
                );

            }
        );

    }


    return article;

}


// ========================================
// OPEN FULLSCREEN VIEWER
// ========================================
//
// The viewer opens immediately using the
// thumbnail, then fetches ONLY:
//
// photoImages/{photoId}/imageBase64
//
// from RTDB.
//

async function openPhotoViewer(photo) {

    const viewer =
        document.getElementById(
            "photoViewer"
        );

    const viewerImage =
        document.getElementById(
            "viewerImage"
        );

    const downloadButton =
        document.getElementById(
            "downloadPhoto"
        );


    if (
        !viewer ||
        !viewerImage ||
        !downloadButton
    ) {
        return;
    }


    // ========================================
    // OPEN IMMEDIATELY
    // ========================================

    viewer.hidden = false;

    document.body.style.overflow =
        "hidden";


    // Show thumbnail immediately

    viewerImage.src =
        photo.thumbnailBase64 ||
        photo.imageBase64 ||
        "";


    // Disable download until full image
    // has actually been fetched.

    downloadButton.removeAttribute(
        "href"
    );

    downloadButton.removeAttribute(
        "download"
    );

    downloadButton.textContent =
        "Loading...";


    // ========================================
    // FETCH FULL IMAGE
    // ========================================

    try {

        /*
         * NEW ARCHITECTURE
         *
         * /photoImages/{photoId}/imageBase64
         */

        const imageRef =
            ref(
                db,
                `photoImages/${photo.id}/imageBase64`
            );


        const snapshot =
            await get(imageRef);


        if (snapshot.exists()) {

            const fullImage =
                snapshot.val();


            viewerImage.src =
                fullImage;


            downloadButton.href =
                fullImage;


            downloadButton.download =
                photo.fileName ||
                "photo";


            downloadButton.textContent =
                "Download";

            return;

        }


        // ========================================
        // OLD PHOTO FALLBACK
        // ========================================

        if (photo.imageBase64) {

            viewerImage.src =
                photo.imageBase64;


            downloadButton.href =
                photo.imageBase64;


            downloadButton.download =
                photo.fileName ||
                "photo";


            downloadButton.textContent =
                "Download";

            return;

        }


        throw new Error(
            "Full-resolution image not found."
        );


    } catch (error) {

        console.error(
            "Failed to load full image:",
            error
        );


        downloadButton.textContent =
            "Image unavailable";

    }

}


// ========================================
// DELETE PHOTO
// ========================================
//
// Deletes:
//
// /photos/{photoId}
//
// AND
//
// /photoImages/{photoId}
//
// in one update.
//

async function deletePhoto(photoId) {

    try {

        const currentUser =
            auth.currentUser;


        if (!currentUser) {

            alert(
                "You must be logged in."
            );

            return;

        }


        // ========================================
        // VERIFY OWNERSHIP
        // ========================================

        const cachedPhoto =
            photoCache.get(photoId);


        if (
            cachedPhoto &&
            cachedPhoto.userId !== currentUser.uid
        ) {

            alert(
                "You can only delete your own photos."
            );

            return;

        }


        /*
         * Atomic multi-location update.
         *
         * Both records disappear together.
         */

        const updates = {};

        updates[
            `photos/${photoId}`
        ] = null;

        updates[
            `photoImages/${photoId}`
        ] = null;


        await update(
            ref(db),
            updates
        );


        // Remove local cache

        photoCache.delete(
            photoId
        );


        console.log(
            "Photo deleted:",
            photoId
        );


    } catch (error) {

        console.error(
            "Failed to delete photo:",
            error
        );


        alert(
            "Could not delete the photo. Please try again."
        );

    }

}


// ========================================
// CLOSE FULLSCREEN VIEWER
// ========================================

const photoViewer =
    document.getElementById(
        "photoViewer"
    );

const closePhotoViewer =
    document.getElementById(
        "closePhotoViewer"
    );


function closeViewer() {

    if (!photoViewer) {
        return;
    }


    photoViewer.hidden =
        true;


    document.body.style.overflow =
        "";


    const viewerImage =
        document.getElementById(
            "viewerImage"
        );


    if (viewerImage) {

        viewerImage.src =
            "";

    }


    const downloadButton =
        document.getElementById(
            "downloadPhoto"
        );


    if (downloadButton) {

        downloadButton.removeAttribute(
            "href"
        );

        downloadButton.removeAttribute(
            "download"
        );

        downloadButton.textContent =
            "Download";

    }

}


if (closePhotoViewer) {

    closePhotoViewer.addEventListener(
        "click",
        closeViewer
    );

}


if (photoViewer) {

    photoViewer.addEventListener(
        "click",
        (event) => {

            if (
                event.target ===
                photoViewer
            ) {

                closeViewer();

            }

        }
    );

}


// ========================================
// ESCAPE KEY
// ========================================

document.addEventListener(
    "keydown",
    (event) => {

        if (
            event.key === "Escape" &&
            photoViewer &&
            !photoViewer.hidden
        ) {

            closeViewer();

        }

    }
);


// ========================================
// DATE
// ========================================

function formatDate(timestamp) {

    if (!timestamp) {
        return "Unknown date";
    }


    return new Date(timestamp)
        .toLocaleString(
            undefined,
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            }
        );

}


// ========================================
// HTML ESCAPING
// ========================================

function escapeHTML(value) {

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll(
            "'",
            "&#039;"
        );

}


// ========================================
// START
// ========================================

loadPhotos();


onAuthStateChanged(
    auth,
    (user) => {

        if (user) {

            loadUserPhotos(user);

        }

    }
);


// ========================================
// EXPORT
// ========================================

export {
    loadPhotos,
    loadUserPhotos,
    formatDate
};
