/* ==========================================================
   ADREACH PUBLISHER PROFILE
   PROFILE MANAGEMENT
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
    updateProfile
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

function getProfileElement(id) {

    return document.getElementById(id);

}


/* ==========================================================
   SIDEBAR
========================================================== */

function openPublisherProfileSidebar() {

    const sidebar =
        getProfileElement("dashboardSidebar");

    const overlay =
        getProfileElement("sidebarOverlay");

    if (sidebar) {
        sidebar.classList.add("open");
    }

    if (overlay) {
        overlay.classList.add("show");
    }

}


function closePublisherProfileSidebar() {

    const sidebar =
        getProfileElement("dashboardSidebar");

    const overlay =
        getProfileElement("sidebarOverlay");

    if (sidebar) {
        sidebar.classList.remove("open");
    }

    if (overlay) {
        overlay.classList.remove("show");
    }

}


/* ==========================================================
   INITIALIZE SIDEBAR
========================================================== */

function initializePublisherProfileSidebar() {

    const mobileMenuButton =
        getProfileElement("mobileMenuButton");

    const closeButton =
        getProfileElement("sidebarCloseButton");

    const overlay =
        getProfileElement("sidebarOverlay");


    if (mobileMenuButton) {

        mobileMenuButton.addEventListener(
            "click",
            openPublisherProfileSidebar
        );

    }


    if (closeButton) {

        closeButton.addEventListener(
            "click",
            closePublisherProfileSidebar
        );

    }


    if (overlay) {

        overlay.addEventListener(
            "click",
            closePublisherProfileSidebar
        );

    }


    document
        .querySelectorAll(".navigation-item")
        .forEach(link => {

            link.addEventListener(
                "click",
                closePublisherProfileSidebar
            );

        });

}


/* ==========================================================
   GET INITIAL
   PROFILE LETTER
========================================================== */

function getProfileInitial(profile) {

    const name =
        profile?.displayName ||
        profile?.email ||
        "Publisher";

    return name
        .trim()
        .charAt(0)
        .toUpperCase() || "P";

}


/* ==========================================================
   SET AVATAR
========================================================== */

function setProfileAvatar(element, profile) {

    if (!element) {
        return;
    }

    const initial =
        getProfileInitial(profile);

    element.textContent = initial;

}


/* ==========================================================
   SET PUBLISHER INFORMATION
========================================================== */

function setPublisherProfileInformation(profile) {

    publisherProfile = profile || {};

    const displayName =
        profile?.displayName ||
        "Publisher";

    const email =
        profile?.email ||
        publisherUser?.email ||
        "—";

    const role =
        profile?.role ||
        "publisher";

    const accountStatus =
        profile?.accountStatus ||
        "active";


    /* ======================================================
       SIDEBAR
    ====================================================== */

    const sidebarName =
        getProfileElement("sidebarProfileName");

    if (sidebarName) {

        sidebarName.textContent =
            displayName;

    }


    setProfileAvatar(
        getProfileElement("sidebarProfileAvatar"),
        profile
    );


    /* ======================================================
       HEADER
    ====================================================== */

    const headerName =
        getProfileElement("headerProfileName");

    if (headerName) {

        headerName.textContent =
            displayName;

    }


    setProfileAvatar(
        getProfileElement("headerProfileAvatar"),
        profile
    );


    /* ======================================================
       LARGE PROFILE
    ====================================================== */

    const profileDisplayName =
        getProfileElement("profileDisplayName");

    if (profileDisplayName) {

        profileDisplayName.textContent =
            displayName;

    }


    const profileEmail =
        getProfileElement("profileEmail");

    if (profileEmail) {

        profileEmail.textContent =
            email;

    }


    setProfileAvatar(
        getProfileElement("profileAvatar"),
        profile
    );


    /* ======================================================
       FORM
    ====================================================== */

    const profileName =
        getProfileElement("profileName");

    if (profileName) {

        profileName.value =
            displayName;

    }


    const profileEmailInput =
        getProfileElement("profileEmailInput");

    if (profileEmailInput) {

        profileEmailInput.value =
            email;

    }


    const profileRole =
        getProfileElement("profileRole");

    if (profileRole) {

        profileRole.value =
            formatProfileRole(role);

    }


    const profileStatus =
        getProfileElement("profileStatus");

    if (profileStatus) {

        profileStatus.value =
            formatProfileStatus(accountStatus);

    }


    /* ======================================================
       ACCOUNT STATUS
    ====================================================== */

    const profileAccountStatus =
        getProfileElement("profileAccountStatus");

    if (profileAccountStatus) {

        profileAccountStatus.textContent =
            formatProfileStatus(accountStatus);

        profileAccountStatus.className =
            `account-status ${accountStatus}`;

    }


    /* ======================================================
       MEMBER SINCE
    ====================================================== */

    const profileCreatedAt =
        getProfileElement("profileCreatedAt");

    if (profileCreatedAt) {

        profileCreatedAt.textContent =
            formatProfileDate(profile?.createdAt);

    }

}


/* ==========================================================
   FORMAT ROLE
========================================================== */

function formatProfileRole(role) {

    if (!role) {
        return "Publisher";
    }

    return String(role)
        .charAt(0)
        .toUpperCase()
        + String(role).slice(1);

}


/* ==========================================================
   FORMAT STATUS
========================================================== */

function formatProfileStatus(status) {

    if (!status) {
        return "Active";
    }

    const normalized =
        String(status).toLowerCase();

    return normalized
        .charAt(0)
        .toUpperCase()
        + normalized.slice(1);

}


/* ==========================================================
   FORMAT DATE
========================================================== */

function formatProfileDate(timestamp) {

    if (!timestamp) {
        return "—";
    }


    try {

        let date;


        if (
            typeof timestamp.toDate ===
            "function"
        ) {

            date = timestamp.toDate();

        } else if (
            timestamp instanceof Date
        ) {

            date = timestamp;

        } else if (
            typeof timestamp === "string" ||
            typeof timestamp === "number"
        ) {

            date = new Date(timestamp);

        }


        if (!date || isNaN(date.getTime())) {

            return "—";

        }


        return date.toLocaleDateString(
            "en-US",
            {
                month: "short",
                day: "numeric",
                year: "numeric"
            }
        );

    } catch (error) {

        return "—";

    }

}


/* ==========================================================
   SHOW FORM MESSAGE
========================================================== */

function showProfileFormMessage(
    message,
    type = "info"
) {

    const messageElement =
        getProfileElement("profileFormMessage");

    if (!messageElement) {
        return;
    }


    messageElement.textContent =
        message;

    messageElement.className =
        `form-message ${type}`;

}


/* ==========================================================
   HIDE FORM MESSAGE
========================================================== */

function hideProfileFormMessage() {

    const messageElement =
        getProfileElement("profileFormMessage");

    if (!messageElement) {
        return;
    }


    messageElement.textContent = "";

    messageElement.className =
        "form-message hidden";

}


/* ==========================================================
   CLEAR NAME ERROR
========================================================== */

function clearProfileNameError() {

    const formGroup =
        getProfileElement("profileName")
            ?.closest(".form-group");

    const errorElement =
        getProfileElement("profileNameError");


    if (formGroup) {

        formGroup.classList.remove(
            "has-error"
        );

    }


    if (errorElement) {

        errorElement.textContent = "";

    }

}


/* ==========================================================
   SET NAME ERROR
========================================================== */

function setProfileNameError(message) {

    const formGroup =
        getProfileElement("profileName")
            ?.closest(".form-group");

    const errorElement =
        getProfileElement("profileNameError");


    if (formGroup) {

        formGroup.classList.add(
            "has-error"
        );

    }


    if (errorElement) {

        errorElement.textContent =
            message;

    }

}


/* ==========================================================
   VALIDATE PROFILE
========================================================== */

function validatePublisherProfileForm() {

    clearProfileNameError();

    const profileName =
        getProfileElement("profileName");

    if (!profileName) {
        return false;
    }


    const name =
        profileName.value.trim();


    if (!name) {

        setProfileNameError(
            "Please enter your display name."
        );

        profileName.focus();

        return false;

    }


    if (name.length < 2) {

        setProfileNameError(
            "Display name must contain at least 2 characters."
        );

        profileName.focus();

        return false;

    }


    if (name.length > 80) {

        setProfileNameError(
            "Display name cannot exceed 80 characters."
        );

        profileName.focus();

        return false;

    }


    return true;

}


/* ==========================================================
   SET SAVE BUTTON LOADING
========================================================== */

function setProfileSaveLoading(
    loading
) {

    const button =
        getProfileElement("saveProfileButton");

    const buttonText =
        getProfileElement("saveProfileButtonText");

    const loader =
        getProfileElement("saveProfileButtonLoader");


    if (!button) {
        return;
    }


    button.disabled =
        loading;


    if (loading) {

        button.classList.add("loading");


        if (buttonText) {

            buttonText.textContent =
                "Saving...";

        }


        if (loader) {

            loader.classList.remove(
                "hidden"
            );

        }

    } else {

        button.classList.remove(
            "loading"
        );


        if (buttonText) {

            buttonText.textContent =
                "Save Changes";

        }


        if (loader) {

            loader.classList.add(
                "hidden"
            );

        }

    }

}


/* ==========================================================
   GET PROFILE ERROR MESSAGE
========================================================== */

function getPublisherProfileErrorMessage(
    error
) {

    if (!error) {
        return "Unable to update your profile.";
    }


    switch (error.code) {

        case "auth/network-request-failed":

            return "Network error. Please check your internet connection.";

        case "auth/requires-recent-login":

            return "Please sign in again before changing your profile.";

        case "permission-denied":

        case "firestore/permission-denied":

            return "You do not have permission to update this profile.";

        case "unavailable":

        case "failed-precondition":

            return "The service is temporarily unavailable. Please try again.";

        default:

            return (
                error.message ||
                "Unable to update your profile."
            );

    }

}


/* ==========================================================
   UPDATE FIREBASE PROFILE
========================================================== */

async function updatePublisherProfileName(
    uid,
    displayName
) {

    const userReference =
        doc(
            db,
            "users",
            uid
        );


    await updateDoc(
        userReference,
        {
            displayName:
                displayName,

            updatedAt:
                serverTimestamp()
        }
    );


    await updateProfile(
        auth.currentUser,
        {
            displayName:
                displayName
        }
    );

}


/* ==========================================================
   HANDLE PROFILE SUBMIT
========================================================== */

async function handlePublisherProfileSubmit(
    event
) {

    event.preventDefault();

    hideProfileFormMessage();


    if (!validatePublisherProfileForm()) {

        return;

    }


    if (!publisherUser) {

        showProfileFormMessage(
            "Your session has expired. Please sign in again.",
            "error"
        );

        return;

    }


    const profileName =
        getProfileElement("profileName");


    const displayName =
        profileName.value.trim();


    const currentName =
        publisherProfile?.displayName ||
        publisherUser.displayName ||
        "";


    if (
        displayName ===
        String(currentName).trim()
    ) {

        showProfileFormMessage(
            "Your profile is already up to date.",
            "info"
        );

        return;

    }


    setProfileSaveLoading(true);


    try {

        await updatePublisherProfileName(
            publisherUser.uid,
            displayName
        );


        publisherUser.displayName =
            displayName;


        publisherProfile = {
            ...publisherProfile,
            displayName:
                displayName,
            updatedAt:
                new Date()
        };


        setPublisherProfileInformation(
            publisherProfile
        );


        showProfileFormMessage(
            "Your profile has been updated successfully.",
            "success"
        );


    } catch (error) {

        console.error(
            "Publisher profile update error:",
            error
        );


        showProfileFormMessage(
            getPublisherProfileErrorMessage(
                error
            ),
            "error"
        );

    } finally {

        setProfileSaveLoading(false);

    }

}


/* ==========================================================
   INITIALIZE PROFILE FORM
========================================================== */

function initializePublisherProfileForm() {

    const form =
        getProfileElement("profileForm");


    if (!form) {
        return;
    }


    form.addEventListener(
        "submit",
        handlePublisherProfileSubmit
    );


    const profileName =
        getProfileElement("profileName");


    if (profileName) {

        profileName.addEventListener(
            "input",
            () => {

                clearProfileNameError();

                hideProfileFormMessage();

            }
        );

    }

}


/* ==========================================================
   INITIALIZE LOGOUT
========================================================== */

function initializePublisherProfileLogout() {

    const logoutButton =
        getProfileElement("logoutButton");


    if (!logoutButton) {
        return;
    }


    logoutButton.addEventListener(
        "click",
        async () => {

            logoutButton.disabled =
                true;


            try {

                await logoutUser();

            } catch (error) {

                console.error(
                    "Publisher logout error:",
                    error
                );

                logoutButton.disabled =
                    false;

            }

        }
    );

}


/* ==========================================================
   INITIALIZE NOTIFICATIONS
========================================================== */

function initializePublisherProfileNotifications() {

    const notificationButton =
        getProfileElement(
            "notificationButton"
        );


    if (!notificationButton) {
        return;
    }


    notificationButton.addEventListener(
        "click",
        () => {

            showProfileFormMessage(
                "You currently have no new notifications.",
                "info"
            );

        }
    );

}


/* ==========================================================
   INITIALIZE PUBLISHER PROFILE
========================================================== */

async function initializePublisherProfile() {

    try {

        initializePublisherProfileSidebar();

        initializePublisherProfileForm();

        initializePublisherProfileLogout();

        initializePublisherProfileNotifications();


        const authResult =
            await requireZongoRole(
                "publisher"
            );


        if (!authResult?.user) {

            return;

        }


        publisherUser =
            authResult.user;


        publisherProfile =
            authResult.profile;


        setPublisherProfileInformation(
            publisherProfile
        );


    } catch (error) {

        console.error(
            "Publisher profile initialization error:",
            error
        );

        showProfileFormMessage(
            "Unable to load your profile. Please refresh the page.",
            "error"
        );

    }

}


/* ==========================================================
   EXPORT
========================================================== */

export {
    initializePublisherProfile
};

