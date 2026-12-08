/* ==========================================================
   ADREACH PUBLISHER ADD PLACEMENT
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
    doc,
    setDoc,
    getDocs,
    query,
    where,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


/* ==========================================================
   STATE
========================================================== */

let publisherUser = null;
let publisherProfile = null;

let publisherWebsites = [];
let selectedWebsite = null;


/* ==========================================================
   GET ELEMENT
========================================================== */

function getAddPlacementElement(id) {

    return document.getElementById(id);

}


/* ==========================================================
   SIDEBAR
========================================================== */

function openPublisherAddPlacementSidebar() {

    const sidebar = getAddPlacementElement("dashboardSidebar");
    const overlay = getAddPlacementElement("sidebarOverlay");

    sidebar?.classList.add("open");
    overlay?.classList.add("open");

    document.body.classList.add("sidebar-open");

}


function closePublisherAddPlacementSidebar() {

    const sidebar = getAddPlacementElement("dashboardSidebar");
    const overlay = getAddPlacementElement("sidebarOverlay");

    sidebar?.classList.remove("open");
    overlay?.classList.remove("open");

    document.body.classList.remove("sidebar-open");

}


function initializePublisherAddPlacementSidebar() {

    getAddPlacementElement("mobileMenuButton")
        ?.addEventListener(
            "click",
            openPublisherAddPlacementSidebar
        );

    getAddPlacementElement("sidebarCloseButton")
        ?.addEventListener(
            "click",
            closePublisherAddPlacementSidebar
        );

    getAddPlacementElement("sidebarOverlay")
        ?.addEventListener(
            "click",
            closePublisherAddPlacementSidebar
        );

    document
        .querySelectorAll(".navigation-item")
        .forEach((navigationItem) => {

            navigationItem.addEventListener(
                "click",
                closePublisherAddPlacementSidebar
            );

        });

}


/* ==========================================================
   PROFILE
========================================================== */

function setPublisherAddPlacementProfile(profile) {

    const displayName =
        profile?.displayName ||
        profile?.name ||
        "Publisher";

    const avatarLetter =
        displayName
            .trim()
            .charAt(0)
            .toUpperCase() || "P";

    const sidebarName =
        getAddPlacementElement("sidebarProfileName");

    const headerName =
        getAddPlacementElement("headerProfileName");

    const sidebarAvatar =
        getAddPlacementElement("sidebarProfileAvatar");

    const headerAvatar =
        getAddPlacementElement("headerProfileAvatar");

    if (sidebarName) {
        sidebarName.textContent = displayName;
    }

    if (headerName) {
        headerName.textContent = displayName;
    }

    if (sidebarAvatar) {
        sidebarAvatar.textContent = avatarLetter;
    }

    if (headerAvatar) {
        headerAvatar.textContent = avatarLetter;
    }

}


/* ==========================================================
   FORM MESSAGE
========================================================== */

function showPlacementFormMessage(message, type = "error") {

    const formMessage =
        getAddPlacementElement("formMessage");

    if (!formMessage) {
        return;
    }

    formMessage.textContent = message;

    formMessage.className =
        `form-message ${type}`;

    formMessage.classList.remove("hidden");

    formMessage.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });

}


function hidePlacementFormMessage() {

    const formMessage =
        getAddPlacementElement("formMessage");

    if (!formMessage) {
        return;
    }

    formMessage.textContent = "";

    formMessage.className =
        "form-message hidden";

}


/* ==========================================================
   FIELD ERRORS
========================================================== */

function clearPlacementFieldErrors() {

    const errorIds = [
        "websiteError",
        "placementNameError",
        "locationError",
        "typeError",
        "formatsError",
        "sizesError",
        "descriptionError"
    ];

    errorIds.forEach((errorId) => {

        const errorElement =
            getAddPlacementElement(errorId);

        if (errorElement) {
            errorElement.textContent = "";
        }

    });

    document
        .querySelectorAll(".form-group.has-error")
        .forEach((group) => {

            group.classList.remove("has-error");

        });

}


function setPlacementFieldError(
    fieldId,
    errorId,
    message
) {

    const field =
        getAddPlacementElement(fieldId);

    const errorElement =
        getAddPlacementElement(errorId);

    if (errorElement) {
        errorElement.textContent = message;
    }

    field?.closest(".form-group")
        ?.classList.add("has-error");

}


/* ==========================================================
   DESCRIPTION COUNTER
========================================================== */

function initializePlacementDescriptionCounter() {

    const description =
        getAddPlacementElement("placementDescription");

    const counter =
        getAddPlacementElement("descriptionCounter");

    if (!description || !counter) {
        return;
    }

    const updateCounter = () => {

        counter.textContent =
            `${description.value.length} / 300`;

    };

    description.addEventListener(
        "input",
        updateCounter
    );

    updateCounter();

}


/* ==========================================================
   WEBSITE DATA
========================================================== */

function getPlacementWebsiteName(website) {

    return (
        website?.name ||
        website?.websiteName ||
        "Unnamed Website"
    );

}


function getPlacementWebsiteDomain(website) {

    return (
        website?.domain ||
        website?.hostname ||
        website?.url ||
        "—"
    );

}


function getPlacementWebsiteCategory(website) {

    return website?.category || "—";

}


function normalizePlacementWebsiteStatus(website) {

    return String(
        website?.status || ""
    ).toLowerCase();

}


/* ==========================================================
   LOAD APPROVED WEBSITES
========================================================== */

async function loadApprovedPlacementWebsites(uid) {

    const websitesReference = collection(
        db,
        "publishers",
        uid,
        "websites"
    );

    const websitesQuery = query(
        websitesReference,
        where("status", "==", "approved")
    );

    const snapshot =
        await getDocs(websitesQuery);

    publisherWebsites = snapshot.docs.map((websiteDoc) => {

        return {
            id: websiteDoc.id,
            ...websiteDoc.data()
        };

    });

    publisherWebsites.sort((firstWebsite, secondWebsite) => {

        const firstTime =
            firstWebsite.createdAt?.toMillis?.() || 0;

        const secondTime =
            secondWebsite.createdAt?.toMillis?.() || 0;

        return secondTime - firstTime;

    });

    renderPlacementWebsiteOptions(
        publisherWebsites
    );

}


/* ==========================================================
   WEBSITE OPTIONS
========================================================== */

function renderPlacementWebsiteOptions(websites) {

    const websiteSelect =
        getAddPlacementElement("websiteSelect");

    if (!websiteSelect) {
        return;
    }

    websiteSelect.innerHTML = "";

    if (!websites.length) {

        const emptyOption =
            document.createElement("option");

        emptyOption.value = "";

        emptyOption.textContent =
            "No approved websites available";

        websiteSelect.appendChild(emptyOption);

        websiteSelect.disabled = true;

        renderSelectedPlacementWebsite(null);

        return;

    }

    websiteSelect.disabled = false;

    const defaultOption =
        document.createElement("option");

    defaultOption.value = "";

    defaultOption.textContent =
        "Select an approved website";

    websiteSelect.appendChild(defaultOption);

    websites.forEach((website) => {

        const option =
            document.createElement("option");

        option.value = website.id;

        option.textContent =
            `${getPlacementWebsiteName(website)} — ${getPlacementWebsiteDomain(website)}`;

        websiteSelect.appendChild(option);

    });

    const websiteId =
        getWebsiteIdFromURL();

    if (websiteId) {

        const websiteExists =
            websites.some(
                (website) => website.id === websiteId
            );

        if (websiteExists) {

            websiteSelect.value = websiteId;

            handlePlacementWebsiteChange();

        }

    }

}


/* ==========================================================
   SELECTED WEBSITE CARD
========================================================== */

function renderSelectedPlacementWebsite(website) {

    const websiteCard =
        getAddPlacementElement("selectedWebsiteCard");

    const websiteName =
        getAddPlacementElement("selectedWebsiteName");

    const websiteDomain =
        getAddPlacementElement("selectedWebsiteDomain");

    const websiteCategory =
        getAddPlacementElement("selectedWebsiteCategory");

    const websiteStatus =
        getAddPlacementElement("selectedWebsiteStatus");

    if (!websiteCard) {
        return;
    }

    if (!website) {

        websiteCard.classList.add("hidden");

        return;

    }

    websiteCard.classList.remove("hidden");

    if (websiteName) {

        websiteName.textContent =
            getPlacementWebsiteName(website);

    }

    if (websiteDomain) {

        websiteDomain.textContent =
            getPlacementWebsiteDomain(website);

    }

    if (websiteCategory) {

        websiteCategory.textContent =
            getPlacementWebsiteCategory(website);

    }

    if (websiteStatus) {

        websiteStatus.textContent =
            normalizePlacementWebsiteStatus(website)
                .replace(/^./, (letter) => letter.toUpperCase());

    }

}


/* ==========================================================
   WEBSITE CHANGE
========================================================== */

function handlePlacementWebsiteChange() {

    const websiteSelect =
        getAddPlacementElement("websiteSelect");

    if (!websiteSelect) {
        return;
    }

    const websiteId =
        websiteSelect.value;

    selectedWebsite =
        publisherWebsites.find(
            (website) => website.id === websiteId
        ) || null;

    renderSelectedPlacementWebsite(
        selectedWebsite
    );

}


/* ==========================================================
   URL PARAMETER
========================================================== */

function getWebsiteIdFromURL() {

    const parameters =
        new URLSearchParams(window.location.search);

    return parameters.get("website") || "";

}


/* ==========================================================
   GET FORM VALUES
========================================================== */

function getSelectedPlacementFormats() {

    return Array.from(
        document.querySelectorAll(
            'input[name="supportedFormats"]:checked'
        )
    ).map((input) => input.value);

}


function getSelectedPlacementSizes() {

    return Array.from(
        document.querySelectorAll(
            'input[name="supportedSizes"]:checked'
        )
    ).map((input) => input.value);

}


function getPlacementFormValues() {

    return {

        websiteId:
            getAddPlacementElement("websiteSelect")
                ?.value.trim() || "",

        name:
            getAddPlacementElement("placementName")
                ?.value.trim() || "",

        location:
            getAddPlacementElement("placementLocation")
                ?.value || "",

        type:
            getAddPlacementElement("placementType")
                ?.value || "",

        supportedFormats:
            getSelectedPlacementFormats(),

        supportedSizes:
            getSelectedPlacementSizes(),

        description:
            getAddPlacementElement("placementDescription")
                ?.value.trim() || ""

    };

}


/* ==========================================================
   VALIDATION
========================================================== */

function validateAddPlacementForm() {

    clearPlacementFieldErrors();

    const values =
        getPlacementFormValues();

    let isValid = true;

    if (!values.websiteId) {

        setPlacementFieldError(
            "websiteSelect",
            "websiteError",
            "Please select an approved website."
        );

        isValid = false;

    }

    if (!values.name) {

        setPlacementFieldError(
            "placementName",
            "placementNameError",
            "Please enter a placement name."
        );

        isValid = false;

    } else if (values.name.length < 3) {

        setPlacementFieldError(
            "placementName",
            "placementNameError",
            "Placement name must contain at least 3 characters."
        );

        isValid = false;

    } else if (values.name.length > 80) {

        setPlacementFieldError(
            "placementName",
            "placementNameError",
            "Placement name cannot exceed 80 characters."
        );

        isValid = false;

    }

    if (!values.location) {

        setPlacementFieldError(
            "placementLocation",
            "locationError",
            "Please select the placement location."
        );

        isValid = false;

    }

    if (!values.type) {

        setPlacementFieldError(
            "placementType",
            "typeError",
            "Please select the placement type."
        );

        isValid = false;

    }

    if (!values.supportedFormats.length) {

        setPlacementFieldError(
            "formatOptions",
            "formatsError",
            "Select at least one supported ad format."
        );

        isValid = false;

    }

    if (!values.supportedSizes.length) {

        setPlacementFieldError(
            "sizeOptions",
            "sizesError",
            "Select at least one supported ad size."
        );

        isValid = false;

    }

    if (values.description.length > 300) {

        setPlacementFieldError(
            "placementDescription",
            "descriptionError",
            "Description cannot exceed 300 characters."
        );

        isValid = false;

    }

    return {
        isValid,
        values
    };

}


/* ==========================================================
   DUPLICATE PLACEMENT CHECK
========================================================== */

async function placementNameAlreadyExists(
    uid,
    websiteId,
    placementName
) {

    const placementsReference = collection(
        db,
        "publishers",
        uid,
        "websites",
        websiteId,
        "placements"
    );

    const placementsQuery = query(
        placementsReference,
        where("name", "==", placementName)
    );

    const snapshot =
        await getDocs(placementsQuery);

    return !snapshot.empty;

}


/* ==========================================================
   SAVE PLACEMENT
========================================================== */

async function savePublisherPlacement(
    uid,
    placementData
) {

    const placementReference = doc(
        collection(
            db,
            "publishers",
            uid,
            "websites",
            placementData.websiteId,
            "placements"
        )
    );

    const placementId =
        placementReference.id;

    await setDoc(
        placementReference,
        {

            placementId,

            uid,

            websiteId:
                placementData.websiteId,

            name:
                placementData.name,

            location:
                placementData.location,

            type:
                placementData.type,

            supportedFormats:
                placementData.supportedFormats,

            supportedSizes:
                placementData.supportedSizes,

            description:
                placementData.description,

            status: "pending",

            active: false,

            impressions: 0,

            clicks: 0,

            createdAt:
                serverTimestamp(),

            updatedAt:
                serverTimestamp()

        }
    );

    return placementId;

}


/* ==========================================================
   BUTTON LOADING
========================================================== */

function setPlacementSubmitLoading(isLoading) {

    const submitButton =
        getAddPlacementElement("submitPlacementButton");

    const submitButtonText =
        getAddPlacementElement("submitButtonText");

    const submitButtonLoader =
        getAddPlacementElement("submitButtonLoader");

    if (!submitButton) {
        return;
    }

    submitButton.disabled = isLoading;

    if (submitButtonText) {

        submitButtonText.textContent =
            isLoading
                ? "Creating Placement..."
                : "Create Placement";

    }

    submitButtonLoader
        ?.classList.toggle(
            "hidden",
            !isLoading
        );

}


/* ==========================================================
   ERROR MESSAGE
========================================================== */

function getAddPlacementErrorMessage(error) {

    if (!error) {
        return "Something went wrong. Please try again.";
    }

    if (error.code === "permission-denied") {

        return "You do not have permission to create this placement.";

    }

    if (error.code === "unavailable") {

        return "The service is temporarily unavailable. Please try again.";

    }

    if (error.code === "failed-precondition") {

        return "Please check your Firebase configuration and indexes.";

    }

    return (
        error.message ||
        "Unable to create placement. Please try again."
    );

}


/* ==========================================================
   FORM SUBMIT
========================================================== */

async function handleAddPlacementSubmit(event) {

    event.preventDefault();

    hidePlacementFormMessage();

    const validation =
        validateAddPlacementForm();

    if (!validation.isValid) {

        showPlacementFormMessage(
            "Please correct the highlighted fields.",
            "error"
        );

        return;

    }

    if (!selectedWebsite) {

        showPlacementFormMessage(
            "Please select a valid approved website.",
            "error"
        );

        return;

    }

    if (
        normalizePlacementWebsiteStatus(selectedWebsite)
        !== "approved"
    ) {

        showPlacementFormMessage(
            "Only approved websites can receive placements.",
            "error"
        );

        return;

    }

    if (!publisherUser?.uid) {

        showPlacementFormMessage(
            "Your session has expired. Please log in again.",
            "error"
        );

        return;

    }

    setPlacementSubmitLoading(true);

    try {

        const placementExists =
            await placementNameAlreadyExists(
                publisherUser.uid,
                validation.values.websiteId,
                validation.values.name
            );

        if (placementExists) {

            setPlacementFieldError(
                "placementName",
                "placementNameError",
                "A placement with this name already exists on this website."
            );

            showPlacementFormMessage(
                "Please choose a different placement name.",
                "error"
            );

            return;

        }

        await savePublisherPlacement(
            publisherUser.uid,
            validation.values
        );

        showPlacementFormMessage(
            "Placement created successfully. It is now pending review.",
            "success"
        );

        setTimeout(() => {

            window.location.href =
                `publisher-placements.html?website=${encodeURIComponent(
                    validation.values.websiteId
                )}`;

        }, 900);

    } catch (error) {

        console.error(
            "Error creating publisher placement:",
            error
        );

        showPlacementFormMessage(
            getAddPlacementErrorMessage(error),
            "error"
        );

    } finally {

        setPlacementSubmitLoading(false);

    }

}


/* ==========================================================
   FORM INITIALIZATION
========================================================== */

function initializeAddPlacementForm() {

    const form =
        getAddPlacementElement("addPlacementForm");

    if (!form) {
        return;
    }

    form.addEventListener(
        "submit",
        handleAddPlacementSubmit
    );

    getAddPlacementElement("websiteSelect")
        ?.addEventListener(
            "change",
            handlePlacementWebsiteChange
        );

}


/* ==========================================================
   LOGOUT
========================================================== */

function initializePublisherAddPlacementLogout() {

    getAddPlacementElement("logoutButton")
        ?.addEventListener(
            "click",
            async () => {

                await logoutUser();

            }
        );

}


/* ==========================================================
   INITIALIZE
========================================================== */

async function initializePublisherAddPlacement() {

    try {

        const authResult =
            await requireZongoRole("publisher");

        if (!authResult?.user) {
            return;
        }

        publisherUser =
            authResult.user;

        publisherProfile =
            authResult.profile;

        setPublisherAddPlacementProfile(
            publisherProfile
        );

        initializePublisherAddPlacementSidebar();

        initializePlacementDescriptionCounter();

        initializeAddPlacementForm();

        initializePublisherAddPlacementLogout();

        await loadApprovedPlacementWebsites(
            publisherUser.uid
        );

    } catch (error) {

        console.error(
            "Error initializing add placement page:",
            error
        );

        showPlacementFormMessage(
            getAddPlacementErrorMessage(error),
            "error"
        );

    }

}


/* ==========================================================
   EXPORT
========================================================== */

export {
    initializePublisherAddPlacement
};

