/* ==========================================================
   ADREACH ROLE-BASED AUTHENTICATION
========================================================== */

import {
    auth,
    db
} from "./firebase.js";

import {
    waitForAuth,
    getAuthErrorMessage
} from "./auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


/* ==========================================================
   ROLE DASHBOARD MAP
========================================================== */

const ROLE_DASHBOARDS = {

    seller:
        "seller-dashboard.html",

    affiliate:
        "affiliate-dashboard.html",

    advertiser:
        "seller-dashboard.html",

    publisher:
        "affiliate-dashboard.html"

};


/* ==========================================================
   GET USER PROFILE
========================================================== */

async function getZongoUserProfile(
    uid
) {

    if (!uid) {

        return null;

    }

    const userRef =
        doc(
            db,
            "users",
            uid
        );

    const userSnapshot =
        await getDoc(
            userRef
        );

    if (
        !userSnapshot.exists()
    ) {

        return null;

    }

    return {

        id:
            userSnapshot.id,

        ...userSnapshot.data()

    };

}


/* ==========================================================
   GET LOGGED-IN USER + PROFILE
========================================================== */

async function getAuthenticatedZongoUser() {

    const user =
        await waitForAuth();

    if (!user) {

        return {

            user:
                null,

            profile:
                null

        };

    }

    const profile =
        await getZongoUserProfile(
            user.uid
        );

    return {

        user,

        profile

    };

}


/* ==========================================================
   CHECK USER ROLE
========================================================== */

async function hasZongoRole(
    requiredRole
) {

    const {

        user,
        profile

    } =
        await getAuthenticatedZongoUser();

    if (!user || !profile) {

        return false;

    }

    return (
        (profile.role === requiredRole ||
        (requiredRole === "seller" && profile.role === "advertiser") ||
        (requiredRole === "affiliate" && profile.role === "publisher"))
    );

}


/* ==========================================================
   REDIRECT TO CORRECT DASHBOARD
========================================================== */

async function redirectToRoleDashboard() {

    const {

        user,
        profile

    } =
        await getAuthenticatedZongoUser();

    /* ======================================================
       NOT LOGGED IN
    ====================================================== */

    if (!user) {

        window.location.href =
            "login.html";

        return null;

    }


    /* ======================================================
       EMAIL NOT VERIFIED
    ====================================================== */

    if (!user.emailVerified) {

        window.location.href =
            "verify-email.html";

        return null;

    }


    /* ======================================================
       PROFILE DOES NOT EXIST
    ====================================================== */

    if (!profile) {

        console.error(
            "Zongo user profile was not found."
        );

        window.location.href =
            "register.html";

        return null;

    }


    /* ======================================================
       ACCOUNT STATUS
    ====================================================== */

    if (
        profile.accountStatus ===
        "suspended"
    ) {

        window.location.href =
            "account-suspended.html";

        return null;

    }


    if (
        profile.accountStatus ===
        "pending"
    ) {

        window.location.href =
            "account-pending.html";

        return null;

    }


    /* ======================================================
       ROLE
    ====================================================== */

    const dashboard =
        ROLE_DASHBOARDS[
            profile.role
        ];


    if (!dashboard) {

        console.error(
            "Unknown Zongo account role:",
            profile.role
        );

        window.location.href =
            "login.html";

        return null;

    }


    /* ======================================================
       REDIRECT
    ====================================================== */

    window.location.href =
        dashboard;

    return {

        user,

        profile,

        dashboard

    };

}


/* ==========================================================
   REQUIRE SPECIFIC ROLE
========================================================== */

async function requireZongoRole(
    requiredRole
) {

    const {

        user,
        profile

    } =
        await getAuthenticatedZongoUser();


    /* ======================================================
       LOGIN REQUIRED
    ====================================================== */

    if (!user) {

        window.location.href =
            "login.html";

        return null;

    }


    /* ======================================================
       EMAIL VERIFICATION
    ====================================================== */

    if (!user.emailVerified) {

        window.location.href =
            "verify-email.html";

        return null;

    }


    /* ======================================================
       PROFILE REQUIRED
    ====================================================== */

    if (!profile) {

        window.location.href =
            "register.html";

        return null;

    }


    /* ======================================================
       ACCOUNT STATUS
    ====================================================== */

    if (
        profile.accountStatus !==
        "active"
    ) {

        if (
            profile.accountStatus ===
            "suspended"
        ) {

            window.location.href =
                "account-suspended.html";

        } else {

            window.location.href =
                "account-pending.html";

        }

        return null;

    }


    /* ======================================================
       ROLE CHECK
    ====================================================== */

    if (
        profile.role !==
        requiredRole
    ) {

        const correctDashboard =
            ROLE_DASHBOARDS[
                profile.role
            ];


        if (correctDashboard) {

            window.location.href =
                correctDashboard;

        } else {

            window.location.href =
                "login.html";

        }

        return null;

    }


    /* ======================================================
       AUTHORIZED
    ====================================================== */

    return {

        user,

        profile

    };

}


/* ==========================================================
   GET CURRENT ROLE
========================================================== */

async function getCurrentZongoRole() {

    const {

        user,
        profile

    } =
        await getAuthenticatedZongoUser();

    if (
        !user ||
        !profile
    ) {

        return null;

    }

    return profile.role;

}


/* ==========================================================
   EXPORT
========================================================== */

export {

    ROLE_DASHBOARDS,

    getZongoUserProfile,

    getAuthenticatedZongoUser,

    hasZongoRole,

    redirectToRoleDashboard,

    requireZongoRole,

    getCurrentZongoRole

};

