import {
    ref,
    get
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-database.js";

import {
    db
} from "./firebase.js";


// ========================================
// ELEMENT
// ========================================

const metadataContainer =
    document.getElementById(
        "metadataContainer"
    );


// ========================================
// PHOTO SELECTION
// ========================================

window.addEventListener(
    "photoSelected",
    (event) => {

        const photo =
            event.detail;


        showMetadata(photo);

    }
);


// ========================================
// SHOW METADATA
// ========================================

function showMetadata(photo) {

    if (!metadataContainer) {
        return;
    }


    metadataContainer.innerHTML = `

        <div class="metadata-card">

            <h3>
                Photo Information
            </h3>


            <div class="metadata-row">

                <span>File name</span>

                <strong>
                    ${escapeHTML(
                        photo.fileName || "Unknown"
                    )}
                </strong>

            </div>


            <div class="metadata-row">

                <span>Uploaded by</span>

                <strong>
                    ${escapeHTML(
                        photo.username || "Unknown"
                    )}
                </strong>

            </div>


            <div class="metadata-row">

                <span>Uploaded</span>

                <strong>
                    ${formatDate(
                        photo.uploadedAt
                    )}
                </strong>

            </div>


            <div class="metadata-row">

                <span>File type</span>

                <strong>
                    ${escapeHTML(
                        photo.mimeType || "Unknown"
                    )}
                </strong>

            </div>


            <div class="metadata-row">

                <span>File size</span>

                <strong>
                    ${formatFileSize(
                        photo.fileSize
                    )}
                </strong>

            </div>


            <div class="metadata-row">

                <span>Photo ID</span>

                <strong class="metadata-id">
                    ${escapeHTML(
                        photo.id || "Unknown"
                    )}
                </strong>

            </div>

        </div>

    `;

}


// ========================================
// DATE
// ========================================

function formatDate(timestamp) {

    if (!timestamp) {
        return "Unknown";

    }


    return new Date(timestamp)
        .toLocaleString(
            undefined,
            {
                day: "2-digit",
                month: "long",
                year: "numeric",

                hour: "2-digit",
                minute: "2-digit"
            }
        );

}


// ========================================
// FILE SIZE
// ========================================

function formatFileSize(bytes) {

    if (!bytes) {
        return "Unknown";
    }


    if (bytes < 1024) {

        return `${bytes} B`;

    }


    if (bytes < 1024 * 1024) {

        return `${(
            bytes / 1024
        ).toFixed(2)} KB`;

    }


    return `${(
        bytes / (1024 * 1024)
    ).toFixed(2)} MB`;

}


// ========================================
// ESCAPE HTML
// ========================================

function escapeHTML(value) {

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

}


export {
    showMetadata
};
