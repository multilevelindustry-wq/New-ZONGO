/* ==========================================================
   ADREACH EMAIL VERIFICATION
========================================================== */

import {
    auth
} from "./firebase.js";

import {
    waitForAuth,
    logoutUser,
    getAuthErrorMessage
} from "./auth.js";

import {
    sendEmailVerification,
    reload
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    redirectToRoleDashboard
} from "./role-auth.js";


/* ==========================================================
   RESEND VERIFICATION EMAIL
========================================================== */

async function resendZongoVerificationEmail() {

    const user =
        await waitForAuth();

    if (!user) {

        throw new Error(
            "You must be logged in to verify your email."
        );

    }

    await sendEmailVerification(
        user
    );

    return true;

}


/* ==========================================================
   REFRESH VERIFICATION STATUS
========================================================== */

async function refreshZongoVerificationStatus() {

    const user =
        await waitForAuth();

    if (!user) {

        return {

            loggedIn: false,

            verified: false

        };

    }

    await reload(
        user
    );

    return {

        loggedIn: true,

        verified:
            auth.currentUser?.emailVerified === true,

        user:
            auth.currentUser

    };

}


/* ==========================================================
   CHECK CURRENT VERIFICATION
========================================================== */

async function isZongoEmailVerified() {

    const result =
        await refreshZongoVerificationStatus();

    return result.verified;

}


/* ==========================================================
   CONTINUE AFTER VERIFICATION
========================================================== */

async function continueAfterZongoVerification() {

    const verified =
        await isZongoEmailVerified();

    if (!verified) {

        return false;

    }

    await redirectToRoleDashboard();

    return true;

}


/* ==========================================================
   EXPORT
========================================================== */

export {

    resendZongoVerificationEmail,

    refreshZongoVerificationStatus,

    isZongoEmailVerified,

    continueAfterZongoVerification,

    getAuthErrorMessage,

    logoutUser

};