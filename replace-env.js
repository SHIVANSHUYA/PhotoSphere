const fs = require("fs");

const file = "js/firebase.js";

let content = fs.readFileSync(file, "utf8");

const variables = {
    "%FIREBASE_API_KEY%":
        process.env.FIREBASE_API_KEY,

    "%FIREBASE_AUTH_DOMAIN%":
        process.env.FIREBASE_AUTH_DOMAIN,

    "%FIREBASE_DATABASE_URL%":
        process.env.FIREBASE_DATABASE_URL,

    "%FIREBASE_PROJECT_ID%":
        process.env.FIREBASE_PROJECT_ID,

    "%FIREBASE_STORAGE_BUCKET%":
        process.env.FIREBASE_STORAGE_BUCKET,

    "%FIREBASE_MESSAGING_SENDER_ID%":
        process.env.FIREBASE_MESSAGING_SENDER_ID,

    "%FIREBASE_APP_ID%":
        process.env.FIREBASE_APP_ID
};


for (const [placeholder, value] of Object.entries(variables)) {

    if (!value) {
        throw new Error(
            `Missing environment variable for ${placeholder}`
        );
    }

    content = content.replaceAll(
        placeholder,
        value
    );

}


fs.writeFileSync(
    file,
    content
);

console.log(
    "Firebase environment variables injected successfully."
);