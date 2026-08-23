import {
    ref,
    push,
    update
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-database.js";

import {
    auth
} from "./firebase.js";

import {
    db
} from "./firebase.js";


// ========================================
// ELEMENTS
// ========================================

const photoInput =
    document.getElementById(
        "photoInput"
    );

const uploadBtn =
    document.getElementById(
        "uploadBtn"
    );

const uploadPreview =
    document.getElementById(
        "uploadPreview"
    );

const uploadStatus =
    document.getElementById(
        "uploadStatus"
    );


// ========================================
// CONSTANTS
// ========================================

const THUMBNAIL_MAX_SIZE =
    500;

const THUMBNAIL_QUALITY =
    0.72;


// ========================================
// FILE PREVIEW
// ========================================

photoInput.addEventListener(
    "change",
    () => {

        const file =
            photoInput.files[0];


        if (!file) {

            uploadPreview.innerHTML =
                "";

            return;

        }


        if (
            !file.type.startsWith(
                "image/"
            )
        ) {

            uploadStatus.textContent =
                "Please select an image.";

            photoInput.value =
                "";

            return;

        }


        const reader =
            new FileReader();


        reader.onload = () => {

            uploadPreview.innerHTML = `

                <img
                    src="${reader.result}"
                    alt="Selected photo"
                >

            `;

        };


        reader.readAsDataURL(file);

    }
);


// ========================================
// UPLOAD
// ========================================

uploadBtn.addEventListener(
    "click",
    async () => {

        const file =
            photoInput.files[0];


        if (!file) {

            uploadStatus.textContent =
                "Please select a photo first.";

            return;

        }


        const user =
            auth.currentUser;


        if (!user) {

            uploadStatus.textContent =
                "You must be logged in.";

            return;

        }


        try {

            uploadBtn.disabled =
                true;


            uploadStatus.textContent =
                "Processing image...";


            // ========================================
            // FULL IMAGE
            // ========================================

            const fullBase64 =
                await fileToBase64(
                    file
                );


            // ========================================
            // THUMBNAIL
            // ========================================

            const thumbnailBase64 =
                await createThumbnail(
                    file
                );


            uploadStatus.textContent =
                "Uploading...";


            // ========================================
            // USERNAME
            // ========================================

            const username =
                user.displayName ||
                "User";


            // ========================================
            // GENERATE PHOTO ID
            // ========================================

            const photoRef =
                push(
                    ref(db, "photos")
                );


            const photoId =
                photoRef.key;


            // ========================================
            // NEW DATA STRUCTURE
            // ========================================

            const updates = {};


            /*
             * Lightweight metadata
             */

            updates[
                `photos/${photoId}`
            ] = {

                userId:
                    user.uid,

                username:
                    username,

                fileName:
                    file.name,

                mimeType:
                    file.type,

                fileSize:
                    file.size,

                uploadedAt:
                    Date.now(),

                thumbnailBase64:
                    thumbnailBase64

            };


            /*
             * Full-resolution Base64
             *
             * Stored separately.
             */

            updates[
                `photoImages/${photoId}/imageBase64`
            ] = fullBase64;


            // ========================================
            // SINGLE ATOMIC WRITE
            // ========================================

            await update(
                ref(db),
                updates
            );


            // ========================================
            // SUCCESS
            // ========================================

            uploadStatus.textContent =
                "Photo uploaded successfully.";


            photoInput.value =
                "";

            uploadPreview.innerHTML =
                "";


        } catch (error) {

            console.error(
                "Upload error:",
                error
            );


            uploadStatus.textContent =
                "Upload failed. Please try again.";

        } finally {

            uploadBtn.disabled =
                false;

        }

    }
);


// ========================================
// FILE → BASE64
// ========================================

function fileToBase64(file) {

    return new Promise(
        (resolve, reject) => {

            const reader =
                new FileReader();


            reader.onload = () => {

                resolve(
                    reader.result
                );

            };


            reader.onerror = () => {

                reject(
                    reader.error
                );

            };


            reader.readAsDataURL(
                file
            );

        }
    );

}


// ========================================
// CREATE THUMBNAIL
// ========================================

function createThumbnail(file) {

    return new Promise(
        (resolve, reject) => {

            const reader =
                new FileReader();


            reader.onload = () => {

                const image =
                    new Image();


                image.onload = () => {

                    let width =
                        image.width;

                    let height =
                        image.height;


                    // ========================================
                    // RESIZE
                    // ========================================

                    if (
                        width >
                        height
                    ) {

                        if (
                            width >
                            THUMBNAIL_MAX_SIZE
                        ) {

                            height =
                                Math.round(
                                    height *
                                    THUMBNAIL_MAX_SIZE /
                                    width
                                );

                            width =
                                THUMBNAIL_MAX_SIZE;

                        }

                    } else {

                        if (
                            height >
                            THUMBNAIL_MAX_SIZE
                        ) {

                            width =
                                Math.round(
                                    width *
                                    THUMBNAIL_MAX_SIZE /
                                    height
                                );

                            height =
                                THUMBNAIL_MAX_SIZE;

                        }

                    }


                    // ========================================
                    // CANVAS
                    // ========================================

                    const canvas =
                        document.createElement(
                            "canvas"
                        );


                    canvas.width =
                        width;

                    canvas.height =
                        height;


                    const context =
                        canvas.getContext(
                            "2d"
                        );


                    context.drawImage(
                        image,
                        0,
                        0,
                        width,
                        height
                    );


                    // ========================================
                    // COMPRESS
                    // ========================================

                    const thumbnail =
                        canvas.toDataURL(
                            "image/jpeg",
                            THUMBNAIL_QUALITY
                        );


                    resolve(
                        thumbnail
                    );

                };


                image.onerror = () => {

                    reject(
                        new Error(
                            "Could not load image."
                        )
                    );

                };


                image.src =
                    reader.result;

            };


            reader.onerror = () => {

                reject(
                    reader.error
                );

            };


            reader.readAsDataURL(
                file
            );

        }
    );

}


export {
    fileToBase64,
    createThumbnail
};
