/* ==========================================================
   PUBLISHER ADD WEBSITE
   Zongo Publisher Dashboard
========================================================== */

import {
    db
} from "./firebase.js";

import {
    requireZongoRole
} from "./role-auth.js";

import {
    logoutUser
} from "./auth.js";

import {
    collection,
    doc,
    setDoc,
    serverTimestamp,
    query,
    where,
    getDocs
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


/* ==========================================================
   STATE
========================================================== */

let publisherUser = null;
let publisherProfile = null;


/* ==========================================================
   ELEMENT HELPER
========================================================== */

function getAddWebsiteElement(id) {
    return document.getElementById(id);
}


/* ==========================================================
   SIDEBAR
========================================================== */

function openPublisherAddWebsiteSidebar() {

    const sidebar =
        getAddWebsiteElement("dashboardSidebar");

    const overlay =
        getAddWebsiteElement("sidebarOverlay");

    if (sidebar) {
        sidebar.classList.add("sidebar-open");
    }

    if (overlay) {
        overlay.classList.add("overlay-visible");
    }

    document.body.classList.add("sidebar-menu-open");
}


function closePublisherAddWebsiteSidebar() {

    const sidebar =
        getAddWebsiteElement("dashboardSidebar");

    const overlay =
        getAddWebsiteElement("sidebarOverlay");

    if (sidebar) {
        sidebar.classList.remove("sidebar-open");
    }

    if (overlay) {
        overlay.classList.remove("overlay-visible");
    }

    document.body.classList.remove("sidebar-menu-open");
}


/* ==========================================================
   INITIALIZE SIDEBAR
========================================================== */

function initializePublisherAddWebsiteSidebar() {

    const mobileMenuButton =
        getAddWebsiteElement("mobileMenuButton");

    const sidebarCloseButton =
        getAddWebsiteElement("sidebarCloseButton");

    const sidebarOverlay =
        getAddWebsiteElement("sidebarOverlay");

    if (mobileMenuButton) {

        mobileMenuButton.addEventListener(
            "click",
            openPublisherAddWebsiteSidebar
        );

    }

    if (sidebarCloseButton) {

        sidebarCloseButton.addEventListener(
            "click",
            closePublisherAddWebsiteSidebar
        );

    }

    if (sidebarOverlay) {

        sidebarOverlay.addEventListener(
            "click",
            closePublisherAddWebsiteSidebar
        );

    }


    /* Close menu after clicking a navigation link */

    document
        .querySelectorAll(".sidebar-nav-link")
        .forEach(link => {

            link.addEventListener("click", () => {

                closePublisherAddWebsiteSidebar();

            });

        });

}


/* ==========================================================
   PROFILE INFORMATION
========================================================== */

function setPublisherAddWebsiteProfile(profile) {

    if (!profile) {
        return;
    }

    publisherProfile = profile;

    const displayName =
        profile.displayName ||
        "Publisher";

    const avatar =
        profile.photoURL ||
        profile.photoUrl ||
        profile.avatar ||
        "https://via.placeholder.com/80";


    const sidebarName =
        getAddWebsiteElement("sidebarProfileName");

    const sidebarAvatar =
        getAddWebsiteElement("sidebarProfileAvatar");

    const headerName =
        getAddWebsiteElement("headerProfileName");

    const headerAvatar =
        getAddWebsiteElement("headerProfileAvatar");


    if (sidebarName) {
        sidebarName.textContent = displayName;
    }

    if (headerName) {
        headerName.textContent = displayName;
    }

    if (sidebarAvatar) {
        sidebarAvatar.src = avatar;
    }

    if (headerAvatar) {
        headerAvatar.src = avatar;
    }


    if (sidebarAvatar) {

        sidebarAvatar.onerror = () => {

            sidebarAvatar.src =
                "https://via.placeholder.com/80";

        };

    }

    if (headerAvatar) {

        headerAvatar.onerror = () => {

            headerAvatar.src =
                "https://via.placeholder.com/80";

        };

    }

}


/* ==========================================================
   DESCRIPTION COUNTER
========================================================== */

function initializeDescriptionCounter() {

    const description =
        getAddWebsiteElement("websiteDescription");

    const counter =
        getAddWebsiteElement("descriptionCounter");

    if (!description || !counter) {
        return;
    }


    const updateCounter = () => {

        const length =
            description.value.length;

        counter.textContent =
            `${length} / 500`;

    };


    description.addEventListener(
        "input",
        updateCounter
    );

    updateCounter();

}


/* ==========================================================
   FORM MESSAGE
========================================================== */

function showWebsiteFormMessage(
    message,
    type = "info"
) {

    const messageElement =
        getAddWebsiteElement("formMessage");

    if (!messageElement) {
        return;
    }

    messageElement.textContent = message;

    messageElement.className =
        `form-message ${type}`;

    messageElement.hidden = false;

}


function hideWebsiteFormMessage() {

    const messageElement =
        getAddWebsiteElement("formMessage");

    if (!messageElement) {
        return;
    }

    messageElement.hidden = true;

    messageElement.textContent = "";

    messageElement.className =
        "form-message";

}


/* ==========================================================
   FIELD ERROR
========================================================== */

function setWebsiteFieldError(
    fieldId,
    errorId,
    message
) {

    const field =
        getAddWebsiteElement(fieldId);

    const error =
        getAddWebsiteElement(errorId);

    if (field) {

        const formGroup =
            field.closest(".form-group");

        if (formGroup) {
            formGroup.classList.add("has-error");
        }

    }

    if (error) {

        error.textContent = message;

        error.hidden = false;

    }

}


function clearWebsiteFieldError(
    fieldId,
    errorId
) {

    const field =
        getAddWebsiteElement(fieldId);

    const error =
        getAddWebsiteElement(errorId);

    if (field) {

        const formGroup =
            field.closest(".form-group");

        if (formGroup) {
            formGroup.classList.remove("has-error");
        }

    }

    if (error) {

        error.textContent = "";

        error.hidden = true;

    }

}


/* ==========================================================
   CLEAR ALL ERRORS
========================================================== */

function clearWebsiteFormErrors() {

    clearWebsiteFieldError(
        "websiteName",
        "websiteNameError"
    );

    clearWebsiteFieldError(
        "websiteDomain",
        "websiteDomainError"
    );

    clearWebsiteFieldError(
        "websiteCategory",
        "websiteCategoryError"
    );

    clearWebsiteFieldError(
        "websiteDescription",
        "websiteDescriptionError"
    );

}


/* ==========================================================
   NORMALIZE WEBSITE URL
========================================================== */

function normalizeWebsiteUrl(value) {

    let urlValue =
        String(value || "").trim();

    if (!urlValue) {
        return "";
    }

    if (
        !urlValue.startsWith("http://") &&
        !urlValue.startsWith("https://")
    ) {

        urlValue =
            `https://${urlValue}`;

    }

    try {

        const parsed =
            new URL(urlValue);

        return parsed.href;

    } catch (error) {

        return "";

    }

}


/* ==========================================================
   GET DOMAIN
========================================================== */

function getWebsiteHostname(url) {

    try {

        const parsed =
            new URL(url);

        return parsed.hostname
            .toLowerCase()
            .replace(/^www\./, "");

    } catch (error) {

        return "";

    }

}


/* ==========================================================
   VALIDATE FORM
========================================================== */

function validateAddWebsiteForm() {

    clearWebsiteFormErrors();

    hideWebsiteFormMessage();


    const name =
        getAddWebsiteElement("websiteName")
            ?.value
            .trim() || "";

    const domainInput =
        getAddWebsiteElement("websiteDomain")
            ?.value
            .trim() || "";

    const category =
        getAddWebsiteElement("websiteCategory")
            ?.value || "";

    const description =
        getAddWebsiteElement("websiteDescription")
            ?.value
            .trim() || "";


    let valid = true;


    /* Website name */

    if (!name) {

        setWebsiteFieldError(
            "websiteName",
            "websiteNameError",
            "Please enter your website name."
        );

        valid = false;

    } else if (name.length < 2) {

        setWebsiteFieldError(
            "websiteName",
            "websiteNameError",
            "Website name must contain at least 2 characters."
        );

        valid = false;

    }


    /* Website URL */

    const normalizedUrl =
        normalizeWebsiteUrl(domainInput);

    if (!domainInput) {

        setWebsiteFieldError(
            "websiteDomain",
            "websiteDomainError",
            "Please enter your website URL."
        );

        valid = false;

    } else if (!normalizedUrl) {

        setWebsiteFieldError(
            "websiteDomain",
            "websiteDomainError",
            "Please enter a valid website URL."
        );

        valid = false;

    }


    /* Category */

    if (!category) {

        setWebsiteFieldError(
            "websiteCategory",
            "websiteCategoryError",
            "Please select a website category."
        );

        valid = false;

    }


    /* Description */

    if (!description) {

        setWebsiteFieldError(
            "websiteDescription",
            "websiteDescriptionError",
            "Please describe your website."
        );

        valid = false;

    } else if (description.length < 20) {

        setWebsiteFieldError(
            "websiteDescription",
            "websiteDescriptionError",
            "Please provide at least 20 characters."
        );

        valid = false;

    }


    return {
        valid,
        data: {
            name,
            domain: normalizedUrl,
            hostname: getWebsiteHostname(normalizedUrl),
            category,
            description
        }
    };

}


/* ==========================================================
   CHECK DUPLICATE WEBSITE
========================================================== */

async function websiteAlreadyExists(
    uid,
    hostname
) {

    if (!uid || !hostname) {
        return false;
    }


    const websitesReference =
        collection(
            db,
            "publishers",
            uid,
            "websites"
        );


    const duplicateQuery =
        query(
            websitesReference,
            where(
                "hostname",
                "==",
                hostname
            )
        );


    const snapshot =
        await getDocs(duplicateQuery);


    return !snapshot.empty;

}


/* ==========================================================
   SET SUBMIT BUTTON LOADING
========================================================== */

function setWebsiteSubmitLoading(isLoading) {

    const button =
        getAddWebsiteElement(
            "submitWebsiteButton"
        );

    const buttonText =
        getAddWebsiteElement(
            "submitButtonText"
        );

    const loader =
        getAddWebsiteElement(
            "submitButtonLoader"
        );

    if (!button) {
        return;
    }


    button.disabled = isLoading;


    if (buttonText) {

        buttonText.textContent =
            isLoading
                ? "Submitting..."
                : "Submit Website";

    }


    if (loader) {
        loader.hidden = !isLoading;
    }

}


/* ==========================================================
   FIREBASE ERROR MESSAGE
========================================================== */

function getAddWebsiteErrorMessage(error) {

    if (!error) {
        return "Something went wrong. Please try again.";
    }


    if (
        error.code ===
        "permission-denied"
    ) {

        return (
            "You do not have permission to submit a website. " +
            "Please make sure you are signed in as a publisher."
        );

    }


    if (
        error.code ===
        "unavailable"
    ) {

        return (
            "The service is temporarily unavailable. " +
            "Please check your internet connection and try again."
        );

    }


    if (
        error.code ===
        "failed-precondition"
    ) {

        return (
            "The request could not be completed. " +
            "Please try again."
        );

    }


    return (
        error.message ||
        "Unable to submit your website. Please try again."
    );

}


/* ==========================================================
   SAVE WEBSITE
========================================================== */

async function savePublisherWebsite(
    uid,
    websiteData
) {

    const websitesReference =
        collection(
            db,
            "publishers",
            uid,
            "websites"
        );


    const websiteReference =
        doc(websitesReference);


    const websiteId =
        websiteReference.id;


    const monthlyTraffic =
        getAddWebsiteElement(
            "monthlyTraffic"
        )?.value || "";


    const audienceCountry =
        getAddWebsiteElement(
            "websiteCountry"
        )?.value || "";


    const websiteDocument = {

        websiteId,

        uid,

        name: websiteData.name,

        domain: websiteData.domain,

        hostname: websiteData.hostname,

        category: websiteData.category,

        description: websiteData.description,

        monthlyTraffic,

        audienceCountry,

        status: "pending",

        activePlacements: 0,

        placementsCount: 0,

        impressions: 0,

        clicks: 0,

        createdAt: serverTimestamp(),

        updatedAt: serverTimestamp()

    };


    await setDoc(
        websiteReference,
        websiteDocument
    );


    return {
        websiteId,
        website: websiteDocument
    };

}


/* ==========================================================
   RESET FORM
========================================================== */

function resetAddWebsiteForm() {

    const form =
        getAddWebsiteElement(
            "addWebsiteForm"
        );

    if (form) {
        form.reset();
    }


    clearWebsiteFormErrors();

    hideWebsiteFormMessage();


    const counter =
        getAddWebsiteElement(
            "descriptionCounter"
        );

    if (counter) {
        counter.textContent = "0 / 500";
    }

}


/* ==========================================================
   HANDLE WEBSITE SUBMISSION
========================================================== */

async function handleAddWebsiteSubmit(event) {

    event.preventDefault();


    const validation =
        validateAddWebsiteForm();


    if (!validation.valid) {

        showWebsiteFormMessage(
            "Please correct the highlighted fields.",
            "error"
        );

        return;

    }


    if (!publisherUser) {

        showWebsiteFormMessage(
            "Your session has expired. Please sign in again.",
            "error"
        );

        return;

    }


    const uid =
        publisherUser.uid;


    setWebsiteSubmitLoading(true);


    try {

        showWebsiteFormMessage(
            "Checking your website information...",
            "info"
        );


        const exists =
            await websiteAlreadyExists(
                uid,
                validation.data.hostname
            );


        if (exists) {

            showWebsiteFormMessage(
                "You have already submitted this website.",
                "error"
            );

            setWebsiteSubmitLoading(false);

            return;

        }


        showWebsiteFormMessage(
            "Submitting your website for review...",
            "info"
        );


        await savePublisherWebsite(
            uid,
            validation.data
        );


        showWebsiteFormMessage(
            "Website submitted successfully. It is now pending review.",
            "success"
        );


        resetAddWebsiteForm();


        setWebsiteSubmitLoading(false);


        setTimeout(() => {

            window.location.href =
                "publisher-websites.html";

        }, 1200);


    } catch (error) {

        console.error(
            "Zongo website submission error:",
            error
        );


        showWebsiteFormMessage(
            getAddWebsiteErrorMessage(error),
            "error"
        );


        setWebsiteSubmitLoading(false);

    }

}


/* ==========================================================
   INITIALIZE FORM
========================================================== */

function initializeAddWebsiteForm() {

    const form =
        getAddWebsiteElement(
            "addWebsiteForm"
        );

    if (!form) {
        return;
    }


    form.addEventListener(
        "submit",
        handleAddWebsiteSubmit
    );


    const nameInput =
        getAddWebsiteElement(
            "websiteName"
        );

    const domainInput =
        getAddWebsiteElement(
            "websiteDomain"
        );

    const categoryInput =
        getAddWebsiteElement(
            "websiteCategory"
        );

    const descriptionInput =
        getAddWebsiteElement(
            "websiteDescription"
        );


    if (nameInput) {

        nameInput.addEventListener(
            "input",
            () => {

                clearWebsiteFieldError(
                    "websiteName",
                    "websiteNameError"
                );

            }
        );

    }


    if (domainInput) {

        domainInput.addEventListener(
            "input",
            () => {

                clearWebsiteFieldError(
                    "websiteDomain",
                    "websiteDomainError"
                );

            }
        );

    }


    if (categoryInput) {

        categoryInput.addEventListener(
            "change",
            () => {

                clearWebsiteFieldError(
                    "websiteCategory",
                    "websiteCategoryError"
                );

            }
        );

    }


    if (descriptionInput) {

        descriptionInput.addEventListener(
            "input",
            () => {

                clearWebsiteFieldError(
                    "websiteDescription",
                    "websiteDescriptionError"
                );

            }
        );

    }

}


/* ==========================================================
   LOGOUT
========================================================== */

function initializePublisherAddWebsiteLogout() {

    const logoutButton =
        getAddWebsiteElement(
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
                    "Zongo logout error:",
                    error
                );

                logoutButton.disabled = false;

            }

        }
    );

}


/* ==========================================================
   INITIALIZE PAGE
========================================================== */

async function initializePublisherAddWebsite() {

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


        setPublisherAddWebsiteProfile(
            publisherProfile
        );


        initializePublisherAddWebsiteSidebar();

        initializeDescriptionCounter();

        initializeAddWebsiteForm();

        initializePublisherAddWebsiteLogout();


    } catch (error) {

        console.error(
            "Zongo add website initialization error:",
            error
        );

    }

}


/* ==========================================================
   EXPORT
========================================================== */

export {
    initializePublisherAddWebsite
};

