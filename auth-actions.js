/* ==========================================================
   ADREACH AUTHENTICATION ACTIONS
========================================================== */

import {
    auth,
    db
} from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendEmailVerification,
    updateProfile
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


/* ==========================================================
   CREATE USER PROFILE
========================================================== */

async function createZongoUserProfile(
    user,
    role,
    displayName
) {

    if (!user) {

        throw new Error(
            "User account was not created."
        );

    }

    if (
        role !== "seller" &&
        role !== "affiliate"
    ) {

        throw new Error(
            "Please select a valid account type."
        );

    }

    const userProfile = {

        uid: user.uid,

        email: user.email || "",

        displayName:
            displayName ||
            user.displayName ||
            "",

        role,

        emailVerified:
            user.emailVerified,

        accountStatus:
            "active",

        affiliateStatus: role === "affiliate" ? "pending" : "not_applicable",

        createdAt:
            serverTimestamp(),

        updatedAt:
            serverTimestamp()

    };


    await setDoc(

        doc(
            db,
            "users",
            user.uid
        ),

        userProfile

    );


    return userProfile;

}


/* ==========================================================
   REGISTER ADREACH USER
========================================================== */

async function registerZongoUser({

    displayName,

    email,

    password,

    role

}) {

    const credential =
        await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );


    const user =
        credential.user;


    if (displayName) {

        await updateProfile(

            user,

            {
                displayName
            }

        );

    }


    await createZongoUserProfile(

        user,
        role,
        displayName

    );


    await sendEmailVerification(
        user
    );


    return user;

}


/* ==========================================================
   LOGIN ADREACH USER
========================================================== */

async function loginZongoUser(
    email,
    password
) {

    const credential =
        await signInWithEmailAndPassword(
            auth,
            email,
            password
        );


    return credential.user;

}


/* ==========================================================
   EXPORT
========================================================== */

export {

    createZongoUserProfile,

    registerZongoUser,

    loginZongoUser

};


