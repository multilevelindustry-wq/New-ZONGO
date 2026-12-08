/* ==========================================================
   PUBLISHER PLACEMENTS
   Zongo Publisher Dashboard
========================================================== */


/* ==========================================================
   IMPORTS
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
    getDocs,
    query,
    where,
    orderBy
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


/* ==========================================================
   STATE
========================================================== */

let publisherUser = null;
let publisherProfile = null;

let publisherWebsites = [];
let publisherPlacements = [];

let selectedWebsite = null;
let currentWebsiteId = "";

let currentStatusFilter = "all";


/* ==========================================================
   ELEMENT HELPER
========================================================== */

function getPlacementElement(id) {

    return document.getElementById(id);

}


/* ==========================================================
   SIDEBAR
========================================================== */

function openPublisherPlacementsSidebar() {

    const sidebar =
        getPlacementElement("dashboardSidebar");

    const overlay =
        getPlacementElement("sidebarOverlay");

    if (sidebar) {
        sidebar.classList.add("sidebar-open");
    }

    if (overlay) {
        overlay.classList.add("overlay-visible");
    }

    document.body.classList.add("sidebar-menu-open");

}


function closePublisherPlacementsSidebar() {

    const sidebar =
        getPlacementElement("dashboardSidebar");

    const overlay =
        getPlacementElement("sidebarOverlay");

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

function initializePublisherPlacementsSidebar() {

    const mobileMenuButton =
        getPlacementElement("mobileMenuButton");

    const sidebarCloseButton =
        getPlacementElement("sidebarCloseButton");

    const sidebarOverlay =
        getPlacementElement("sidebarOverlay");


    if (mobileMenuButton) {

        mobileMenuButton.addEventListener(
            "click",
            openPublisherPlacementsSidebar
        );

    }


    if (sidebarCloseButton) {

        sidebarCloseButton.addEventListener(
            "click",
            closePublisherPlacementsSidebar
        );

    }


    if (sidebarOverlay) {

        sidebarOverlay.addEventListener(
            "click",
            closePublisherPlacementsSidebar
        );

    }


    document
        .querySelectorAll(".navigation-item")
        .forEach(item => {

            item.addEventListener(
                "click",
                closePublisherPlacementsSidebar
            );

        });

}


/* ==========================================================
   PROFILE INFORMATION
========================================================== */

function setPublisherPlacementsProfile(profile) {

    const sidebarName =
        getPlacementElement("sidebarProfileName");

    const headerName =
        getPlacementElement("headerProfileName");

    const sidebarAvatar =
        getPlacementElement("sidebarProfileAvatar");

    const headerAvatar =
        getPlacementElement("headerProfileAvatar");


    const displayName =
        profile?.displayName ||
        profile?.name ||
        "Publisher";


    const avatarLetter =
        displayName
            .trim()
            .charAt(0)
            .toUpperCase() || "P";


    if (sidebarName) {
        sidebarName.textContent = displayName;
    }

    if (headerName) {
        headerName.textContent = displayName;
    }

    if (sidebarAvatar) {

        sidebarAvatar.textContent =
            avatarLetter;

    }

    if (headerAvatar) {

        headerAvatar.textContent =
            avatarLetter;

    }


    /*
       If a profile photo exists, use it.
       This supports future profile implementation
       without requiring changes to this page.
    */

    const photoURL =
        profile?.photoURL ||
        profile?.photoUrl ||
        profile?.profileImage ||
        profile?.photo;


    if (photoURL) {

        if (sidebarAvatar) {

            sidebarAvatar.innerHTML = "";

            const image =
                document.createElement("img");

            image.src = photoURL;
            image.alt = displayName;

            sidebarAvatar.appendChild(image);

        }


        if (headerAvatar) {

            headerAvatar.innerHTML = "";

            const image =
                document.createElement("img");

            image.src = photoURL;
            image.alt = displayName;

            headerAvatar.appendChild(image);

        }

    }

}


/* ==========================================================
   FORMAT NUMBERS
========================================================== */

function formatPlacementNumber(value) {

    const number =
        Number(value) || 0;

    return number.toLocaleString();

}


/* ==========================================================
   FORMAT DATE
========================================================== */

function formatPlacementDate(value) {

    if (!value) {
        return "—";
    }


    try {

        let date;


        if (
            typeof value.toDate === "function"
        ) {

            date = value.toDate();

        } else if (
            value instanceof Date
        ) {

            date = value;

        } else {

            date = new Date(value);

        }


        if (Number.isNaN(date.getTime())) {
            return "—";
        }


        return date.toLocaleDateString(
            undefined,
            {
                year: "numeric",
                month: "short",
                day: "numeric"
            }
        );

    } catch (error) {

        return "—";

    }

}


/* ==========================================================
   GET PLACEMENT NAME
========================================================== */

function getPlacementName(placement) {

    return (
        placement?.name ||
        placement?.placementName ||
        placement?.title ||
        "Unnamed Placement"
    );

}


/* ==========================================================
   GET PLACEMENT LOCATION
========================================================== */

function getPlacementLocation(placement) {

    return (
        placement?.location ||
        placement?.position ||
        placement?.adLocation ||
        placement?.slot ||
        "Website"
    );

}


/* ==========================================================
   GET PLACEMENT TYPE
========================================================== */

function getPlacementType(placement) {

    return (
        placement?.type ||
        placement?.placementType ||
        placement?.format ||
        "Display"
    );

}


/* ==========================================================
   NORMALIZE STATUS
========================================================== */

function normalizePlacementStatus(placement) {

    return String(
        placement?.status || "pending"
    ).toLowerCase();

}


/* ==========================================================
   STATUS LABEL
========================================================== */

function getPlacementStatusLabel(status) {

    const labels = {

        active: "Active",

        pending: "Pending",

        paused: "Paused",

        rejected: "Rejected",

        suspended: "Suspended"

    };


    return labels[status] || "Pending";

}


/* ==========================================================
   LOAD PUBLISHER WEBSITES
========================================================== */

async function loadPublisherPlacementWebsites(uid) {

    const websitesRef =
        collection(
            db,
            "publishers",
            uid,
            "websites"
        );


    const websitesQuery =
        query(
            websitesRef,
            where("status", "==", "approved"),
            orderBy("createdAt", "desc")
        );


    const snapshot =
        await getDocs(websitesQuery);


    publisherWebsites =
        snapshot.docs.map(documentSnapshot => {

            return {
                id: documentSnapshot.id,
                ...documentSnapshot.data()
            };

        });


    return publisherWebsites;

}


/* ==========================================================
   RENDER WEBSITE SELECT
========================================================== */

function renderPlacementWebsiteOptions(websites) {

    const select =
        getPlacementElement("websiteSelect");

    if (!select) {
        return;
    }


    select.innerHTML = "";


    if (!websites.length) {

        const option =
            document.createElement("option");

        option.value = "";

        option.textContent =
            "No approved websites";

        select.appendChild(option);

        return;

    }


    const defaultOption =
        document.createElement("option");

    defaultOption.value = "";

    defaultOption.textContent =
        "Select a website";

    select.appendChild(defaultOption);


    websites.forEach(website => {

        const option =
            document.createElement("option");

        option.value = website.id;

        option.textContent =
            website.name ||
            website.websiteName ||
            website.domain ||
            website.hostname ||
            "Unnamed Website";

        select.appendChild(option);

    });

}


/* ==========================================================
   LOAD PLACEMENTS
========================================================== */

async function loadPublisherPlacements(
    uid,
    websiteId
) {

    publisherPlacements = [];


    if (!websiteId) {

        renderPlacementList([]);

        updatePlacementSummary([]);

        return [];

    }


    const placementsRef =
        collection(
            db,
            "publishers",
            uid,
            "websites",
            websiteId,
            "placements"
        );


    const placementsQuery =
        query(
            placementsRef,
            orderBy("createdAt", "desc")
        );


    const snapshot =
        await getDocs(placementsQuery);


    publisherPlacements =
        snapshot.docs.map(documentSnapshot => {

            return {
                id: documentSnapshot.id,
                ...documentSnapshot.data()
            };

        });


    return publisherPlacements;

}


/* ==========================================================
   FIND WEBSITE
========================================================== */

function findPublisherWebsite(websiteId) {

    return publisherWebsites.find(
        website => website.id === websiteId
    ) || null;

}


/* ==========================================================
   SHOW SELECTED WEBSITE
========================================================== */

function renderSelectedWebsite(website) {

    const card =
        getPlacementElement("selectedWebsiteCard");

    const name =
        getPlacementElement("selectedWebsiteName");

    const domain =
        getPlacementElement("selectedWebsiteDomain");

    const viewButton =
        getPlacementElement("viewWebsiteButton");

    const addButton =
        getPlacementElement("addPlacementButton");


    if (!website) {

        if (card) {
            card.classList.add("hidden");
        }

        return;

    }


    selectedWebsite = website;


    if (card) {
        card.classList.remove("hidden");
    }


    if (name) {

        name.textContent =
            website.name ||
            website.websiteName ||
            website.domain ||
            "Unnamed Website";

    }


    if (domain) {

        domain.textContent =
            website.domain ||
            website.hostname ||
            website.url ||
            "—";

    }


    if (viewButton) {

        viewButton.href =
            `publisher-websites.html?website=${encodeURIComponent(
                website.id
            )}`;

    }


    if (addButton) {

        addButton.href =
            `publisher-add-placement.html?website=${encodeURIComponent(
                website.id
            )}`;

    }

}


/* ==========================================================
   FILTER PLACEMENTS
========================================================== */

function getFilteredPlacements() {

    if (currentStatusFilter === "all") {

        return [...publisherPlacements];

    }


    return publisherPlacements.filter(
        placement =>
            normalizePlacementStatus(placement) ===
            currentStatusFilter
    );

}


/* ==========================================================
   UPDATE SUMMARY
========================================================== */

function updatePlacementSummary(
    placements
) {

    const totalElement =
        getPlacementElement("totalPlacements");

    const activeElement =
        getPlacementElement("activePlacements");

    const pendingElement =
        getPlacementElement("pendingPlacements");

    const impressionsElement =
        getPlacementElement("totalImpressions");


    let active = 0;
    let pending = 0;
    let impressions = 0;


    placements.forEach(placement => {

        const status =
            normalizePlacementStatus(placement);


        if (status === "active") {
            active++;
        }


        if (status === "pending") {
            pending++;
        }


        impressions +=
            Number(
                placement.impressions
            ) || 0;

    });


    if (totalElement) {

        totalElement.textContent =
            formatPlacementNumber(
                placements.length
            );

    }


    if (activeElement) {

        activeElement.textContent =
            formatPlacementNumber(active);

    }


    if (pendingElement) {

        pendingElement.textContent =
            formatPlacementNumber(pending);

    }


    if (impressionsElement) {

        impressionsElement.textContent =
            formatPlacementNumber(impressions);

    }

}


/* ==========================================================
   RENDER PLACEMENT LIST
========================================================== */

function renderPlacementList(
    placements
) {

    const list =
        getPlacementElement("placementList");

    const emptyState =
        getPlacementElement("placementEmptyState");

    const loading =
        getPlacementElement("placementLoading");

    const errorState =
        getPlacementElement("placementErrorState");


    if (!list) {
        return;
    }


    list.innerHTML = "";


    if (loading) {
        loading.classList.add("hidden");
    }

    if (errorState) {
        errorState.classList.add("hidden");
    }


    if (!placements.length) {

        list.classList.add("hidden");

        if (emptyState) {
            emptyState.classList.remove("hidden");
        }

        return;

    }


    if (emptyState) {
        emptyState.classList.add("hidden");
    }


    list.classList.remove("hidden");


    placements.forEach(placement => {

        list.appendChild(
            createPlacementCard(placement)
        );

    });

}


/* ==========================================================
   CREATE PLACEMENT CARD
========================================================== */

function createPlacementCard(placement) {

    const card =
        document.createElement("article");

    card.className =
        "placement-card";


    const status =
        normalizePlacementStatus(placement);


    const placementName =
        getPlacementName(placement);


    const location =
        getPlacementLocation(placement);


    const type =
        getPlacementType(placement);


    const impressions =
        Number(
            placement.impressions
        ) || 0;


    const clicks =
        Number(
            placement.clicks
        ) || 0;


    const ctr =
        impressions > 0
            ? ((clicks / impressions) * 100).toFixed(2)
            : "0.00";


    const formats =
        Array.isArray(
            placement.supportedFormats
        )
            ? placement.supportedFormats.join(", ")
            : (
                placement.supportedFormats ||
                placement.adFormats ||
                "Display"
            );


    const sizes =
        Array.isArray(
            placement.supportedSizes
        )
            ? placement.supportedSizes.join(", ")
            : (
                placement.supportedSizes ||
                placement.adSizes ||
                "Responsive"
            );


    const createdAt =
        formatPlacementDate(
            placement.createdAt
        );


    card.innerHTML = `
        <div class="placement-card-header">

            <div class="placement-card-title">

                <h3>
                    ${escapePlacementHTML(
                        placementName
                    )}
                </h3>

                <p>
                    ${escapePlacementHTML(
                        location
                    )}
                </p>

            </div>

            <span class="placement-status ${escapePlacementHTML(status)}">
                ${escapePlacementHTML(
                    getPlacementStatusLabel(status)
                )}
            </span>

        </div>


        <div class="placement-details">

            <div class="placement-detail">

                <span>
                    Location
                </span>

                <strong>
                    ${escapePlacementHTML(
                        location
                    )}
                </strong>

            </div>


            <div class="placement-detail">

                <span>
                    Type
                </span>

                <strong>
                    ${escapePlacementHTML(
                        type
                    )}
                </strong>

            </div>


            <div class="placement-detail">

                <span>
                    Formats
                </span>

                <strong>
                    ${escapePlacementHTML(
                        formats
                    )}
                </strong>

            </div>


            <div class="placement-detail">

                <span>
                    Sizes
                </span>

                <strong>
                    ${escapePlacementHTML(
                        sizes
                    )}
                </strong>

            </div>

        </div>


        <div class="placement-metrics">

            <div class="placement-metric">

                <span>
                    Impressions
                </span>

                <strong>
                    ${formatPlacementNumber(
                        impressions
                    )}
                </strong>

            </div>


            <div class="placement-metric">

                <span>
                    Clicks
                </span>

                <strong>
                    ${formatPlacementNumber(
                        clicks
                    )}
                </strong>

            </div>


            <div class="placement-metric">

                <span>
                    CTR
                </span>

                <strong>
                    ${ctr}%
                </strong>

            </div>

        </div>


        <div class="placement-card-footer">

            <small>
                Created ${escapePlacementHTML(
                    createdAt
                )}
            </small>

            <div class="placement-card-footer-actions">

                <a
                    class="placement-action-button"
                    href="publisher-ad-code.html?website=${encodeURIComponent(
                        currentWebsiteId
                    )}&placement=${encodeURIComponent(
                        placement.id
                    )}"
                >
                    Get Code
                </a>

            </div>

        </div>
    `;


    return card;

}


/* ==========================================================
   ESCAPE HTML
========================================================== */

function escapePlacementHTML(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


/* ==========================================================
   SHOW LOADING
========================================================== */

function showPlacementLoading() {

    const loading =
        getPlacementElement("placementLoading");

    const list =
        getPlacementElement("placementList");

    const emptyState =
        getPlacementElement("placementEmptyState");

    const errorState =
        getPlacementElement("placementErrorState");


    if (loading) {
        loading.classList.remove("hidden");
    }

    if (list) {
        list.classList.add("hidden");
    }

    if (emptyState) {
        emptyState.classList.add("hidden");
    }

    if (errorState) {
        errorState.classList.add("hidden");
    }

}


/* ==========================================================
   SHOW ERROR
========================================================== */

function showPlacementError(error) {

    const loading =
        getPlacementElement("placementLoading");

    const list =
        getPlacementElement("placementList");

    const emptyState =
        getPlacementElement("placementEmptyState");

    const errorState =
        getPlacementElement("placementErrorState");

    const errorMessage =
        getPlacementElement("placementErrorMessage");


    if (loading) {
        loading.classList.add("hidden");
    }

    if (list) {
        list.classList.add("hidden");
    }

    if (emptyState) {
        emptyState.classList.add("hidden");
    }

    if (errorState) {
        errorState.classList.remove("hidden");
    }


    if (errorMessage) {

        errorMessage.textContent =
            getPlacementErrorMessage(error);

    }

}


/* ==========================================================
   ERROR MESSAGE
========================================================== */

function getPlacementErrorMessage(error) {

    if (!error) {
        return "Unable to load your ad placements.";
    }


    if (
        error.code ===
        "permission-denied"
    ) {

        return (
            "You do not have permission to view these placements."
        );

    }


    if (
        error.code ===
        "failed-precondition"
    ) {

        return (
            "Firestore needs an index for this query. "
            + "Create the required index and try again."
        );

    }


    if (
        error.code ===
        "unavailable"
    ) {

        return (
            "The service is temporarily unavailable. "
            + "Please check your connection and try again."
        );

    }


    return (
        error.message ||
        "Something went wrong while loading your placements."
    );

}


/* ==========================================================
   HANDLE WEBSITE CHANGE
========================================================== */

async function handlePlacementWebsiteChange() {

    const select =
        getPlacementElement("websiteSelect");

    if (!select) {
        return;
    }


    const websiteId =
        select.value;


    currentWebsiteId =
        websiteId;


    const website =
        findPublisherWebsite(websiteId);


    renderSelectedWebsite(website);


    if (!websiteId) {

        publisherPlacements = [];

        updatePlacementSummary([]);

        renderPlacementList([]);

        return;

    }


    showPlacementLoading();


    try {

        await loadPublisherPlacements(
            publisherUser.uid,
            websiteId
        );


        updatePlacementSummary(
            publisherPlacements
        );


        renderPlacementList(
            getFilteredPlacements()
        );


    } catch (error) {

        console.error(
            "Unable to load publisher placements:",
            error
        );


        showPlacementError(error);

    }

}


/* ==========================================================
   HANDLE STATUS FILTER
========================================================== */

function handlePlacementStatusFilter() {

    const filter =
        getPlacementElement(
            "placementStatusFilter"
        );


    if (!filter) {
        return;
    }


    currentStatusFilter =
        filter.value || "all";


    const filtered =
        getFilteredPlacements();


    renderPlacementList(filtered);

}


/* ==========================================================
   INITIALIZE FILTERS
========================================================== */

function initializePlacementFilters() {

    const websiteSelect =
        getPlacementElement("websiteSelect");

    const statusFilter =
        getPlacementElement(
            "placementStatusFilter"
        );


    if (websiteSelect) {

        websiteSelect.addEventListener(
            "change",
            handlePlacementWebsiteChange
        );

    }


    if (statusFilter) {

        statusFilter.addEventListener(
            "change",
            handlePlacementStatusFilter
        );

    }

}


/* ==========================================================
   READ WEBSITE FROM URL
========================================================== */

function getWebsiteIdFromURL() {

    const params =
        new URLSearchParams(
            window.location.search
        );


    return (
        params.get("website") ||
        ""
    );

}


/* ==========================================================
   READ PLACEMENT FROM URL
========================================================== */

function getPlacementIdFromURL() {

    const params =
        new URLSearchParams(
            window.location.search
        );


    return (
        params.get("placement") ||
        ""
    );

}


/* ==========================================================
   SELECT WEBSITE
========================================================== */

function selectWebsiteFromURL() {

    const websiteId =
        getWebsiteIdFromURL();


    const select =
        getPlacementElement("websiteSelect");


    if (
        !websiteId ||
        !select
    ) {

        return false;

    }


    const websiteExists =
        publisherWebsites.some(
            website =>
                website.id === websiteId
        );


    if (!websiteExists) {
        return false;
    }


    select.value =
        websiteId;


    currentWebsiteId =
        websiteId;


    selectedWebsite =
        findPublisherWebsite(
            websiteId
        );


    renderSelectedWebsite(
        selectedWebsite
    );


    return true;

}


/* ==========================================================
   SELECT PLACEMENT FROM URL
========================================================== */

function getPlacementFromURL() {

    const placementId =
        getPlacementIdFromURL();


    if (!placementId) {
        return;
    }


    const placement =
        publisherPlacements.find(
            item =>
                item.id === placementId
        );


    if (!placement) {
        return;
    }


    const cardList =
        getPlacementElement("placementList");


    if (!cardList) {
        return;
    }


    /*
       Give the selected placement a temporary
       visual focus without changing the existing CSS.
    */

    const cards =
        cardList.querySelectorAll(
            ".placement-card"
        );


    const placementCards =
        Array.from(cards);


    const index =
        publisherPlacements.findIndex(
            item =>
                item.id === placementId
        );


    if (
        index >= 0 &&
        placementCards[index]
    ) {

        placementCards[index].scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    }

}


/* ==========================================================
   RETRY
========================================================== */

function initializePlacementRetry() {

    const retryButton =
        getPlacementElement(
            "retryPlacementButton"
        );


    if (!retryButton) {
        return;
    }


    retryButton.addEventListener(
        "click",
        async () => {

            if (!publisherUser) {
                return;
            }


            try {

                showPlacementLoading();


                await loadPublisherPlacements(
                    publisherUser.uid,
                    currentWebsiteId
                );


                updatePlacementSummary(
                    publisherPlacements
                );


                renderPlacementList(
                    getFilteredPlacements()
                );


            } catch (error) {

                console.error(
                    "Retry failed:",
                    error
                );


                showPlacementError(error);

            }

        }
    );

}


/* ==========================================================
   LOGOUT
========================================================== */

function initializePublisherPlacementsLogout() {

    const logoutButton =
        getPlacementElement("logoutButton");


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
                    "Publisher logout failed:",
                    error
                );


                logoutButton.disabled = false;

            }

        }
    );

}


/* ==========================================================
   NOTIFICATION BUTTON
========================================================== */

function initializePlacementNotifications() {

    const notificationButton =
        getPlacementElement(
            "notificationButton"
        );


    if (!notificationButton) {
        return;
    }


    notificationButton.addEventListener(
        "click",
        () => {

            /*
               Notification system will be connected
               to Firebase later.
            */

            notificationButton.blur();

        }
    );

}


/* ==========================================================
   INITIALIZE PUBLISHER PLACEMENTS
========================================================== */

async function initializePublisherPlacements() {

    initializePublisherPlacementsSidebar();

    initializePlacementFilters();

    initializePlacementRetry();

    initializePublisherPlacementsLogout();

    initializePlacementNotifications();


    showPlacementLoading();


    try {

        const authResult =
            await requireZongoRole(
                "publisher"
            );


        if (
            !authResult ||
            !authResult.user
        ) {

            return;

        }


        publisherUser =
            authResult.user;


        publisherProfile =
            authResult.profile;


        setPublisherPlacementsProfile(
            publisherProfile
        );


        await loadPublisherPlacementWebsites(
            publisherUser.uid
        );


        renderPlacementWebsiteOptions(
            publisherWebsites
        );


        if (!publisherWebsites.length) {

            publisherPlacements = [];

            updatePlacementSummary([]);

            renderPlacementList([]);

            return;

        }


        const websiteFromURL =
            selectWebsiteFromURL();


        /*
           If a website was supplied in the URL,
           load that website's placements.
        */

        if (websiteFromURL) {

            await handlePlacementWebsiteChange();

            getPlacementFromURL();

            return;

        }


        /*
           Otherwise automatically select
           the first approved website.
        */

        const websiteSelect =
            getPlacementElement(
                "websiteSelect"
            );


        if (websiteSelect) {

            websiteSelect.value =
                publisherWebsites[0].id;

        }


        currentWebsiteId =
            publisherWebsites[0].id;


        selectedWebsite =
            publisherWebsites[0];


        renderSelectedWebsite(
            selectedWebsite
        );


        await handlePlacementWebsiteChange();


    } catch (error) {

        console.error(
            "Publisher placements initialization failed:",
            error
        );


        showPlacementError(error);

    }

}


/* ==========================================================
   EXPORT
========================================================== */

export {
    initializePublisherPlacements
};

