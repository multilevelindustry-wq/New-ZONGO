/* ==========================================================
   PUBLISHER SUPPORT
   Zongo Publisher Dashboard
========================================================== */

import { db } from "./firebase.js";

import {
    requireZongoRole
} from "./role-auth.js";

import {
    logoutUser
} from "./auth.js";

import {
    collection,
    addDoc,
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

function getSupportElement(id) {
    return document.getElementById(id);
}


/* ==========================================================
   SIDEBAR
========================================================== */

function openSupportSidebar() {

    const sidebar = getSupportElement("dashboardSidebar");
    const overlay = getSupportElement("sidebarOverlay");

    if (!sidebar) {
        return;
    }

    sidebar.classList.add("open");

    if (overlay) {
        overlay.classList.add("active");
    }

    document.body.classList.add("sidebar-open");

}


function closeSupportSidebar() {

    const sidebar = getSupportElement("dashboardSidebar");
    const overlay = getSupportElement("sidebarOverlay");

    if (sidebar) {
        sidebar.classList.remove("open");
    }

    if (overlay) {
        overlay.classList.remove("active");
    }

    document.body.classList.remove("sidebar-open");

}


/* ==========================================================
   HAMBURGER MENU
========================================================== */

function initializeSupportHamburgerMenu() {

    const menuButton =
        getSupportElement("mobileMenuButton");

    const closeButton =
        getSupportElement("sidebarCloseButton");

    const overlay =
        getSupportElement("sidebarOverlay");

    if (menuButton) {

        menuButton.addEventListener(
            "click",
            () => {

                const sidebar =
                    getSupportElement("dashboardSidebar");

                if (!sidebar) {
                    return;
                }

                if (sidebar.classList.contains("open")) {

                    closeSupportSidebar();

                } else {

                    openSupportSidebar();

                }

            }
        );

    }


    if (closeButton) {

        closeButton.addEventListener(
            "click",
            closeSupportSidebar
        );

    }


    if (overlay) {

        overlay.addEventListener(
            "click",
            closeSupportSidebar
        );

    }


    /* ======================================================
       CLOSE SIDEBAR WHEN NAVIGATION LINK IS CLICKED
    ====================================================== */

    const navigationLinks =
        document.querySelectorAll(
            ".sidebar-navigation a"
        );

    navigationLinks.forEach(link => {

        link.addEventListener(
            "click",
            closeSupportSidebar
        );

    });


    /* ======================================================
       CLOSE SIDEBAR WITH ESCAPE KEY
    ====================================================== */

    document.addEventListener(
        "keydown",
        event => {

            if (event.key === "Escape") {
                closeSupportSidebar();
            }

        }
    );


    /* ======================================================
       KEEP SIDEBAR CLOSED AFTER RESIZING TO DESKTOP
    ====================================================== */

    window.addEventListener(
        "resize",
        () => {

            if (window.innerWidth > 900) {
                closeSupportSidebar();
            }

        }
    );

}


/* ==========================================================
   PROFILE INITIAL
========================================================== */

function getPublisherInitial() {

    const name =
        publisherProfile?.displayName ||
        publisherUser?.displayName ||
        publisherUser?.email ||
        "Publisher";

    return name
        .trim()
        .charAt(0)
        .toUpperCase() || "P";

}


/* ==========================================================
   SET PROFILE INFORMATION
========================================================== */

function setPublisherSupportInformation() {

    const displayName =
        publisherProfile?.displayName ||
        publisherUser?.displayName ||
        publisherUser?.email ||
        "Publisher";

    const avatarInitial =
        getPublisherInitial();


    const sidebarName =
        getSupportElement(
            "sidebarProfileName"
        );

    const sidebarAvatar =
        getSupportElement(
            "sidebarProfileAvatar"
        );

    const headerName =
        getSupportElement(
            "headerProfileName"
        );

    const headerAvatar =
        getSupportElement(
            "headerProfileAvatar"
        );


    if (sidebarName) {

        sidebarName.textContent =
            displayName;

    }


    if (sidebarAvatar) {

        sidebarAvatar.textContent =
            avatarInitial;

    }


    if (headerName) {

        headerName.textContent =
            displayName;

    }


    if (headerAvatar) {

        headerAvatar.textContent =
            avatarInitial;

    }

}


/* ==========================================================
   FORM MESSAGE
========================================================== */

function showSupportFormMessage(
    message,
    type = "error"
) {

    const messageElement =
        getSupportElement(
            "supportFormMessage"
        );

    if (!messageElement) {
        return;
    }


    messageElement.textContent =
        message;


    messageElement.classList.remove(
        "hidden",
        "success",
        "error"
    );


    messageElement.classList.add(
        type === "success"
            ? "success"
            : "error"
    );


    messageElement.hidden = false;

}


/* ==========================================================
   CLEAR FORM MESSAGE
========================================================== */

function clearSupportFormMessage() {

    const messageElement =
        getSupportElement(
            "supportFormMessage"
        );

    if (!messageElement) {
        return;
    }


    messageElement.textContent = "";

    messageElement.classList.add(
        "hidden"
    );

    messageElement.classList.remove(
        "success",
        "error"
    );

    messageElement.hidden = true;

}


/* ==========================================================
   FIELD ERROR
========================================================== */

function showSupportFieldError(
    elementId,
    message
) {

    const element =
        getSupportElement(elementId);

    if (!element) {
        return;
    }


    element.textContent =
        message;

    element.classList.remove(
        "hidden"
    );

    element.hidden = false;

}


/* ==========================================================
   CLEAR FIELD ERROR
========================================================== */

function clearSupportFieldError(
    elementId
) {

    const element =
        getSupportElement(elementId);

    if (!element) {
        return;
    }


    element.textContent = "";

    element.classList.add(
        "hidden"
    );

    element.hidden = true;

}


/* ==========================================================
   CLEAR ALL FIELD ERRORS
========================================================== */

function clearAllSupportFieldErrors() {

    clearSupportFieldError(
        "supportCategoryError"
    );

    clearSupportFieldError(
        "supportSubjectError"
    );

    clearSupportFieldError(
        "supportMessageError"
    );

}


/* ==========================================================
   MESSAGE COUNTER
========================================================== */

function updateSupportMessageCounter() {

    const messageInput =
        getSupportElement(
            "supportMessage"
        );

    const counter =
        getSupportElement(
            "supportMessageCounter"
        );

    if (!messageInput || !counter) {
        return;
    }


    const length =
        messageInput.value.length;


    counter.textContent =
        `${length} / 2000`;


    if (length >= 1900) {

        counter.classList.add(
            "warning"
        );

    } else {

        counter.classList.remove(
            "warning"
        );

    }


    if (length >= 2000) {

        counter.classList.add(
            "limit"
        );

    } else {

        counter.classList.remove(
            "limit"
        );

    }

}


/* ==========================================================
   FORM VALIDATION
========================================================== */

function validateSupportForm() {

    const categoryInput =
        getSupportElement(
            "supportCategory"
        );

    const subjectInput =
        getSupportElement(
            "supportSubject"
        );

    const messageInput =
        getSupportElement(
            "supportMessage"
        );


    if (
        !categoryInput ||
        !subjectInput ||
        !messageInput
    ) {

        return false;

    }


    clearAllSupportFieldErrors();


    let valid = true;


    const category =
        categoryInput.value.trim();

    const subject =
        subjectInput.value.trim();

    const message =
        messageInput.value.trim();


    /* ======================================================
       CATEGORY
    ====================================================== */

    if (!category) {

        showSupportFieldError(
            "supportCategoryError",
            "Please select a support category."
        );

        valid = false;

    }


    /* ======================================================
       SUBJECT
    ====================================================== */

    if (!subject) {

        showSupportFieldError(
            "supportSubjectError",
            "Please enter a subject."
        );

        valid = false;

    } else if (subject.length < 3) {

        showSupportFieldError(
            "supportSubjectError",
            "Subject must contain at least 3 characters."
        );

        valid = false;

    } else if (subject.length > 120) {

        showSupportFieldError(
            "supportSubjectError",
            "Subject cannot exceed 120 characters."
        );

        valid = false;

    }


    /* ======================================================
       MESSAGE
    ====================================================== */

    if (!message) {

        showSupportFieldError(
            "supportMessageError",
            "Please describe your issue."
        );

        valid = false;

    } else if (message.length < 10) {

        showSupportFieldError(
            "supportMessageError",
            "Please provide more details about your issue."
        );

        valid = false;

    } else if (message.length > 2000) {

        showSupportFieldError(
            "supportMessageError",
            "Message cannot exceed 2000 characters."
        );

        valid = false;

    }


    return valid;

}


/* ==========================================================
   SUBMIT BUTTON LOADING
========================================================== */

function setSupportSubmitLoading(
    loading
) {

    const button =
        getSupportElement(
            "submitSupportButton"
        );

    const buttonText =
        getSupportElement(
            "submitSupportButtonText"
        );

    const loader =
        getSupportElement(
            "submitSupportButtonLoader"
        );


    if (button) {

        button.disabled =
            loading;

    }


    if (buttonText) {

        buttonText.classList.toggle(
            "hidden",
            loading
        );

        buttonText.hidden =
            loading;

    }


    if (loader) {

        loader.classList.toggle(
            "hidden",
            !loading
        );

        loader.hidden =
            !loading;

    }

}


/* ==========================================================
   CREATE SUPPORT TICKET
========================================================== */

async function createSupportTicket() {

    if (!publisherUser) {

        throw new Error(
            "Your publisher account could not be identified."
        );

    }


    const categoryInput =
        getSupportElement(
            "supportCategory"
        );

    const subjectInput =
        getSupportElement(
            "supportSubject"
        );

    const messageInput =
        getSupportElement(
            "supportMessage"
        );


    const category =
        categoryInput.value.trim();

    const subject =
        subjectInput.value.trim();

    const message =
        messageInput.value.trim();


    const displayName =
        publisherProfile?.displayName ||
        publisherUser.displayName ||
        "";


    const email =
        publisherProfile?.email ||
        publisherUser.email ||
        "";


    const supportTicketsReference =
        collection(
            db,
            "users",
            publisherUser.uid,
            "supportTickets"
        );


    const ticketData = {

        uid: publisherUser.uid,

        email: email,

        displayName: displayName,

        category: category,

        subject: subject,

        message: message,

        status: "open",

        createdAt:
            serverTimestamp(),

        updatedAt:
            serverTimestamp()

    };


    const ticket =
        await addDoc(
            supportTicketsReference,
            ticketData
        );


    return ticket.id;

}


/* ==========================================================
   RESET FORM
========================================================== */

function resetSupportForm() {

    const form =
        getSupportElement(
            "supportForm"
        );

    if (!form) {
        return;
    }


    form.reset();


    clearAllSupportFieldErrors();


    updateSupportMessageCounter();

}


/* ==========================================================
   SUBMIT SUPPORT FORM
========================================================== */

async function handleSupportFormSubmit(
    event
) {

    event.preventDefault();


    clearSupportFormMessage();


    if (!validateSupportForm()) {
        return;
    }


    setSupportSubmitLoading(true);


    try {

        await createSupportTicket();


        resetSupportForm();


        showSupportFormMessage(
            "Your support request has been sent successfully. Our support team will review it and get back to you.",
            "success"
        );


    } catch (error) {

        console.error(
            "Zongo support ticket error:",
            error
        );


        showSupportFormMessage(
            getSupportErrorMessage(error),
            "error"
        );


    } finally {

        setSupportSubmitLoading(false);

    }

}


/* ==========================================================
   INITIALIZE SUPPORT FORM
========================================================== */

function initializeSupportForm() {

    const form =
        getSupportElement(
            "supportForm"
        );

    if (!form) {
        return;
    }


    form.addEventListener(
        "submit",
        handleSupportFormSubmit
    );


    const categoryInput =
        getSupportElement(
            "supportCategory"
        );

    const subjectInput =
        getSupportElement(
            "supportSubject"
        );

    const messageInput =
        getSupportElement(
            "supportMessage"
        );


    if (categoryInput) {

        categoryInput.addEventListener(
            "change",
            () => {

                clearSupportFieldError(
                    "supportCategoryError"
                );

            }
        );

    }


    if (subjectInput) {

        subjectInput.addEventListener(
            "input",
            () => {

                clearSupportFieldError(
                    "supportSubjectError"
                );

            }
        );

    }


    if (messageInput) {

        messageInput.addEventListener(
            "input",
            () => {

                updateSupportMessageCounter();

                clearSupportFieldError(
                    "supportMessageError"
                );

            }
        );

    }


    updateSupportMessageCounter();

}


/* ==========================================================
   NOTIFICATIONS
========================================================== */

function initializeSupportNotifications() {

    const notificationButton =
        getSupportElement(
            "notificationButton"
        );

    if (!notificationButton) {
        return;
    }


    notificationButton.addEventListener(
        "click",
        () => {

            /*
             * Notification functionality can be
             * connected to the Zongo notification
             * system later.
             */

        }
    );

}


/* ==========================================================
   LOGOUT
========================================================== */

function initializeSupportLogout() {

    const logoutButton =
        getSupportElement(
            "logoutButton"
        );

    if (!logoutButton) {
        return;
    }


    logoutButton.addEventListener(
        "click",
        async () => {

            try {

                logoutButton.disabled =
                    true;


                await logoutUser();


                window.location.href =
                    "login.html";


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
   FIREBASE ERROR MESSAGE
========================================================== */

function getSupportErrorMessage(error) {

    if (!error) {

        return (
            "Something went wrong. Please try again."
        );

    }


    if (
        error.code ===
        "permission-denied"
    ) {

        return (
            "You do not have permission to submit a support request."
        );

    }


    if (
        error.code ===
        "unavailable"
    ) {

        return (
            "The service is temporarily unavailable. Please try again."
        );

    }


    if (
        error.code ===
        "network-request-failed"
    ) {

        return (
            "Network error. Please check your internet connection."
        );

    }


    return (
        error.message ||
        "We could not send your support request. Please try again."
    );

}


/* ==========================================================
   INITIALIZE PUBLISHER SUPPORT
========================================================== */

async function initializePublisherSupport() {

    try {

        const authResult =
            await requireZongoRole(
                "publisher"
            );


        if (!authResult) {
            return;
        }


        publisherUser =
            authResult.user ||
            authResult;


        publisherProfile =
            authResult.profile ||
            null;


        setPublisherSupportInformation();


        initializeSupportHamburgerMenu();


        initializeSupportForm();


        initializeSupportNotifications();


        initializeSupportLogout();


    } catch (error) {

        console.error(
            "Publisher support initialization error:",
            error
        );


        showSupportFormMessage(
            getSupportErrorMessage(error),
            "error"
        );

    }

}


/* ==========================================================
   EXPORT
========================================================== */

export {
    initializePublisherSupport
};



/* ==========================================================
   PUBLISHER NAVIGATION
========================================================== */


/* ==========================================================
   DOM ELEMENTS
========================================================== */

const sidebar =
    document.getElementById(
        "dashboardSidebar"
    );

const sidebarOverlay =
    document.getElementById(
        "sidebarOverlay"
    );

const sidebarCloseButton =
    document.getElementById(
        "sidebarCloseButton"
    );

const mobileMenuButton =
    document.getElementById(
        "mobileMenuButton"
    );

const navigationItems =
    document.querySelectorAll(
        ".navigation-item"
    );


/* ==========================================================
   OPEN SIDEBAR
========================================================== */

function openPublisherSidebar() {

    if (!sidebar) {
        return;
    }

    sidebar.classList.add(
        "is-open"
    );

    if (sidebarOverlay) {

        sidebarOverlay.classList.add(
            "is-visible"
        );

    }

    document.body.classList.add(
        "sidebar-open"
    );

}


/* ==========================================================
   CLOSE SIDEBAR
========================================================== */

function closePublisherSidebar() {

    if (!sidebar) {
        return;
    }

    sidebar.classList.remove(
        "is-open"
    );

    if (sidebarOverlay) {

        sidebarOverlay.classList.remove(
            "is-visible"
        );

    }

    document.body.classList.remove(
        "sidebar-open"
    );

}


/* ==========================================================
   TOGGLE SIDEBAR
========================================================== */

function togglePublisherSidebar() {

    if (!sidebar) {
        return;
    }

    if (
        sidebar.classList.contains(
            "is-open"
        )
    ) {

        closePublisherSidebar();

    } else {

        openPublisherSidebar();

    }

}


/* ==========================================================
   SET ACTIVE NAVIGATION ITEM
========================================================== */

function setActiveNavigationItem() {

    const currentPage =
        window.location.pathname
            .split("/")
            .pop()
            .toLowerCase();

    navigationItems.forEach(
        function (navigationItem) {

            const linkPage =
                navigationItem
                    .getAttribute("href")
                    ?.split("/")
                    .pop()
                    .toLowerCase();

            navigationItem.classList.toggle(
                "active",
                linkPage === currentPage
            );

        }
    );

}


/* ==========================================================
   INITIALIZE NAVIGATION
========================================================== */

export function initializePublisherNavigation() {

    if (mobileMenuButton) {

        mobileMenuButton.addEventListener(
            "click",
            togglePublisherSidebar
        );

    }


    if (sidebarCloseButton) {

        sidebarCloseButton.addEventListener(
            "click",
            closePublisherSidebar
        );

    }


    if (sidebarOverlay) {

        sidebarOverlay.addEventListener(
            "click",
            closePublisherSidebar
        );

    }


    navigationItems.forEach(
        function (navigationItem) {

            navigationItem.addEventListener(
                "click",
                function () {

                    closePublisherSidebar();

                }
            );

        }
    );


    setActiveNavigationItem();

}


/* ==========================================================
   INITIALIZE
========================================================== */

initializePublisherNavigation();
