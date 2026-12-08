/* ==========================================================
   PUBLISHER SETTINGS
   ADREACH
========================================================== */

import {
    auth,
    db
} from "./firebase.js";

import {
    requireZongoRole
} from "./role-auth.js";

import {
    logoutUser
} from "./auth.js";

import {
    sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    doc,
    updateDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


/* ==========================================================
   STATE
========================================================== */

let publisherUser = null;
let publisherProfile = null;


/* ==========================================================
   GET ELEMENT
========================================================== */

function getSettingsElement(id) {

    return document.getElementById(id);

}


/* ==========================================================
   SIDEBAR
========================================================== */

function openPublisherSettingsSidebar() {

    const sidebar =
        getSettingsElement("dashboardSidebar");

    const overlay =
        getSettingsElement("sidebarOverlay");

    if (sidebar) {

        sidebar.classList.add("sidebar-open");

    }

    if (overlay) {

        overlay.classList.add("active");

    }

}


function closePublisherSettingsSidebar() {

    const sidebar =
        getSettingsElement("dashboardSidebar");

    const overlay =
        getSettingsElement("sidebarOverlay");

    if (sidebar) {

        sidebar.classList.remove("sidebar-open");

    }

    if (overlay) {

        overlay.classList.remove("active");

    }

}


function initializePublisherSettingsSidebar() {

    const mobileMenuButton =
        getSettingsElement("mobileMenuButton");

    const closeButton =
        getSettingsElement("sidebarCloseButton");

    const overlay =
        getSettingsElement("sidebarOverlay");


    if (mobileMenuButton) {

        mobileMenuButton.addEventListener(
            "click",
            openPublisherSettingsSidebar
        );

    }


    if (closeButton) {

        closeButton.addEventListener(
            "click",
            closePublisherSettingsSidebar
        );

    }


    if (overlay) {

        overlay.addEventListener(
            "click",
            closePublisherSettingsSidebar
        );

    }


    document
        .querySelectorAll(".navigation-item")
        .forEach(item => {

            item.addEventListener(
                "click",
                closePublisherSettingsSidebar
            );

        });

}


/* ==========================================================
   PROFILE INITIAL
========================================================== */

function getSettingsProfileInitial(profile) {

    const displayName =
        profile?.displayName?.trim();

    if (displayName) {

        return displayName
            .charAt(0)
            .toUpperCase();

    }

    const email =
        profile?.email?.trim();

    if (email) {

        return email
            .charAt(0)
            .toUpperCase();

    }

    return "P";

}


/* ==========================================================
   SET PROFILE AVATAR
========================================================== */

function setSettingsProfileAvatar(
    element,
    profile
) {

    if (!element) {

        return;

    }

    element.textContent =
        getSettingsProfileInitial(profile);

}


/* ==========================================================
   SET PUBLISHER INFORMATION
========================================================== */

function setPublisherSettingsInformation(profile) {

    publisherProfile = profile;

    const displayName =
        profile?.displayName?.trim()
        || "Publisher";

    const email =
        profile?.email?.trim()
        || "—";

    const role =
        profile?.role
        || "publisher";

    const accountStatus =
        profile?.accountStatus
        || "active";


    setSettingsProfileAvatar(
        getSettingsElement("sidebarProfileAvatar"),
        profile
    );


    setSettingsProfileAvatar(
        getSettingsElement("headerProfileAvatar"),
        profile
    );


    const sidebarProfileName =
        getSettingsElement("sidebarProfileName");

    if (sidebarProfileName) {

        sidebarProfileName.textContent =
            displayName;

    }


    const headerProfileName =
        getSettingsElement("headerProfileName");

    if (headerProfileName) {

        headerProfileName.textContent =
            displayName;

    }


    const settingsEmail =
        getSettingsElement("settingsEmail");

    if (settingsEmail) {

        settingsEmail.textContent =
            email;

    }


    const roleStatus =
        document.querySelector(
            ".setting-status.neutral"
        );

    if (roleStatus) {

        roleStatus.textContent =
            formatPublisherSettingsRole(role);

    }


    const accountStatusElement =
        getSettingsElement(
            "settingsAccountStatus"
        );

    if (accountStatusElement) {

        accountStatusElement.textContent =
            formatPublisherSettingsStatus(
                accountStatus
            );

        accountStatusElement.classList.toggle(
            "neutral",
            accountStatus !== "active"
        );

    }

}


/* ==========================================================
   FORMAT ROLE
========================================================== */

function formatPublisherSettingsRole(role) {

    const normalizedRole =
        String(role || "")
            .trim()
            .toLowerCase();


    if (normalizedRole === "publisher") {

        return "Publisher";

    }


    if (normalizedRole === "advertiser") {

        return "Advertiser";

    }


    if (normalizedRole === "admin") {

        return "Admin";

    }


    return "Publisher";

}


/* ==========================================================
   FORMAT ACCOUNT STATUS
========================================================== */

function formatPublisherSettingsStatus(status) {

    const normalizedStatus =
        String(status || "")
            .trim()
            .toLowerCase();


    if (normalizedStatus === "active") {

        return "Active";

    }


    if (normalizedStatus === "pending") {

        return "Pending";

    }


    if (normalizedStatus === "suspended") {

        return "Suspended";

    }


    if (normalizedStatus === "disabled") {

        return "Disabled";

    }


    return "Active";

}


/* ==========================================================
   EMAIL VERIFICATION STATUS
========================================================== */

function updatePublisherEmailVerificationStatus() {

    const user =
        publisherUser || auth.currentUser;

    if (!user) {

        return;

    }


    const verified =
        user.emailVerified === true;


    const statusElements = [

        getSettingsElement(
            "emailVerificationStatus"
        ),

        getSettingsElement(
            "securityVerificationStatus"
        )

    ];


    statusElements.forEach(element => {

        if (!element) {

            return;

        }


        element.textContent =
            verified
                ? "Verified"
                : "Not Verified";


        element.classList.toggle(
            "neutral",
            !verified
        );

    });

}


/* ==========================================================
   FORM MESSAGE
========================================================== */

function showSettingsMessage(
    elementId,
    message,
    type = "info"
) {

    const element =
        getSettingsElement(elementId);

    if (!element) {

        return;

    }


    element.textContent =
        message;

    element.className =
        `form-message ${type}`;

}


function hideSettingsMessage(elementId) {

    const element =
        getSettingsElement(elementId);

    if (!element) {

        return;

    }


    element.textContent = "";

    element.className =
        "form-message hidden";

}


/* ==========================================================
   LOAD NOTIFICATION PREFERENCES
========================================================== */

function loadNotificationPreferences() {

    const preferences =
        publisherProfile?.notificationPreferences
        || {};


    const emailNotifications =
        getSettingsElement(
            "emailNotifications"
        );

    const earningsNotifications =
        getSettingsElement(
            "earningsNotifications"
        );

    const placementNotifications =
        getSettingsElement(
            "placementNotifications"
        );

    const accountAlerts =
        getSettingsElement(
            "accountAlerts"
        );


    if (emailNotifications) {

        emailNotifications.checked =
            preferences.emailNotifications
            !== false;

    }


    if (earningsNotifications) {

        earningsNotifications.checked =
            preferences.earningsNotifications
            !== false;

    }


    if (placementNotifications) {

        placementNotifications.checked =
            preferences.placementNotifications
            !== false;

    }


    if (accountAlerts) {

        accountAlerts.checked =
            preferences.accountAlerts
            !== false;

    }

}


/* ==========================================================
   GET NOTIFICATION PREFERENCES
========================================================== */

function getNotificationPreferences() {

    return {

        emailNotifications:
            getSettingsElement(
                "emailNotifications"
            )?.checked === true,

        earningsNotifications:
            getSettingsElement(
                "earningsNotifications"
            )?.checked === true,

        placementNotifications:
            getSettingsElement(
                "placementNotifications"
            )?.checked === true,

        accountAlerts:
            getSettingsElement(
                "accountAlerts"
            )?.checked === true

    };

}


/* ==========================================================
   SAVE NOTIFICATION PREFERENCES
========================================================== */

async function saveNotificationPreferences(
    uid,
    preferences
) {

    if (!uid) {

        throw new Error(
            "Publisher account could not be identified."
        );

    }


    const userRef =
        doc(
            db,
            "users",
            uid
        );


    await updateDoc(
        userRef,
        {

            notificationPreferences:
                preferences,

            updatedAt:
                serverTimestamp()

        }
    );


    if (publisherProfile) {

        publisherProfile.notificationPreferences =
            preferences;

    }

}


/* ==========================================================
   NOTIFICATION FORM
========================================================== */

async function handleNotificationSettingsSubmit(
    event
) {

    event.preventDefault();


    hideSettingsMessage(
        "notificationSettingsMessage"
    );


    if (!publisherUser) {

        showSettingsMessage(
            "notificationSettingsMessage",
            "Your account could not be identified. Please refresh the page.",
            "error"
        );

        return;

    }


    const button =
        getSettingsElement(
            "saveNotificationSettingsButton"
        );

    const buttonText =
        getSettingsElement(
            "saveNotificationSettingsText"
        );

    const loader =
        getSettingsElement(
            "saveNotificationSettingsLoader"
        );


    if (button) {

        button.disabled = true;

    }


    if (buttonText) {

        buttonText.textContent =
            "Saving...";

    }


    if (loader) {

        loader.classList.remove(
            "hidden"
        );

    }


    try {

        const preferences =
            getNotificationPreferences();


        await saveNotificationPreferences(
            publisherUser.uid,
            preferences
        );


        showSettingsMessage(
            "notificationSettingsMessage",
            "Your notification preferences have been saved.",
            "success"
        );


    } catch (error) {

        console.error(
            "Notification settings error:",
            error
        );


        showSettingsMessage(
            "notificationSettingsMessage",
            getPublisherSettingsErrorMessage(
                error
            ),
            "error"
        );


    } finally {

        if (button) {

            button.disabled = false;

        }


        if (buttonText) {

            buttonText.textContent =
                "Save Preferences";

        }


        if (loader) {

            loader.classList.add(
                "hidden"
            );

        }

    }

}


/* ==========================================================
   INITIALIZE NOTIFICATION SETTINGS
========================================================== */

function initializeNotificationSettings() {

    const form =
        getSettingsElement(
            "notificationSettingsForm"
        );


    if (!form) {

        return;

    }


    form.addEventListener(
        "submit",
        handleNotificationSettingsSubmit
    );

}


/* ==========================================================
   PASSWORD RESET
========================================================== */

async function handlePasswordReset() {

    hideSettingsMessage(
        "securitySettingsMessage"
    );


    const user =
        publisherUser || auth.currentUser;


    if (!user) {

        showSettingsMessage(
            "securitySettingsMessage",
            "Your account could not be identified. Please refresh the page.",
            "error"
        );

        return;

    }


    const email =
        user.email?.trim();


    if (!email) {

        showSettingsMessage(
            "securitySettingsMessage",
            "No email address is associated with this account.",
            "error"
        );

        return;

    }


    const button =
        getSettingsElement(
            "resetPasswordButton"
        );


    if (button) {

        button.disabled = true;

        button.textContent =
            "Sending...";

    }


    try {

        await sendPasswordResetEmail(
            auth,
            email
        );


        showSettingsMessage(
            "securitySettingsMessage",
            `A password reset email has been sent to ${email}.`,
            "success"
        );


    } catch (error) {

        console.error(
            "Password reset error:",
            error
        );


        showSettingsMessage(
            "securitySettingsMessage",
            getPublisherSettingsErrorMessage(
                error
            ),
            "error"
        );


    } finally {

        if (button) {

            button.disabled = false;

            button.textContent =
                "Change";

        }

    }

}


/* ==========================================================
   INITIALIZE PASSWORD RESET
========================================================== */

function initializePasswordReset() {

    const button =
        getSettingsElement(
            "resetPasswordButton"
        );


    if (!button) {

        return;

    }


    button.addEventListener(
        "click",
        handlePasswordReset
    );

}


/* ==========================================================
   NOTIFICATION BUTTON
========================================================== */

function initializePublisherSettingsNotifications() {

    const button =
        getSettingsElement(
            "notificationButton"
        );


    if (!button) {

        return;

    }


    button.addEventListener(
        "click",
        () => {

            showSettingsMessage(
                "accountSettingsMessage",
                "You have no new notifications.",
                "info"
            );

        }
    );

}


/* ==========================================================
   LOGOUT
========================================================== */

function initializePublisherSettingsLogout() {

    const logoutButton =
        getSettingsElement(
            "logoutButton"
        );


    if (!logoutButton) {

        return;

    }


    logoutButton.addEventListener(
        "click",
        async () => {

            logoutButton.disabled = true;


            try {

                await logoutUser();

            } catch (error) {

                console.error(
                    "Publisher logout error:",
                    error
                );

                logoutButton.disabled = false;

            }

        }
    );

}


/* ==========================================================
   ERROR MESSAGE
========================================================== */

function getPublisherSettingsErrorMessage(
    error
) {

    const code =
        error?.code || "";


    switch (code) {

        case "auth/invalid-email":

            return "The account email address is invalid.";

        case "auth/user-not-found":

            return "No account was found for this email address.";

        case "auth/too-many-requests":

            return "Too many requests were made. Please try again later.";

        case "auth/network-request-failed":

            return "Network error. Please check your internet connection.";

        case "permission-denied":

            return "You do not have permission to update these settings.";

        case "failed-precondition":

            return "The requested operation could not be completed.";

        case "unavailable":

            return "The service is temporarily unavailable. Please try again.";

        default:

            return error?.message
                || "Something went wrong. Please try again.";

    }

}


/* ==========================================================
   INITIALIZE PUBLISHER SETTINGS
========================================================== */

async function initializePublisherSettings() {

    try {

        const authResult =
            await requireZongoRole(
                "publisher"
            );


        if (!authResult) {

            return;

        }


        publisherUser =
            authResult.user;

        publisherProfile =
            authResult.profile;


        initializePublisherSettingsSidebar();

        initializeNotificationSettings();

        initializePasswordReset();

        initializePublisherSettingsLogout();

        initializePublisherSettingsNotifications();


        setPublisherSettingsInformation(
            publisherProfile
        );


        loadNotificationPreferences();

        updatePublisherEmailVerificationStatus();


    } catch (error) {

        console.error(
            "Publisher settings initialization error:",
            error
        );

    }

}


/* ==========================================================
   EXPORT
========================================================== */

export {

    initializePublisherSettings

};

