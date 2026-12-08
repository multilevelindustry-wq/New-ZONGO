/* ==========================================================
   ADREACH PUBLISHER WEBSITES
   FIREBASE + FIRESTORE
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
    orderBy
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


/* ==========================================================
   STATE
========================================================== */

let publisherWebsites = [];

let filteredWebsites = [];


/* ==========================================================
   OPEN SIDEBAR
========================================================== */

function openPublisherWebsitesSidebar() {

    const sidebar =
        document.getElementById("dashboardSidebar");

    const overlay =
        document.getElementById("sidebarOverlay");


    if (sidebar) {

        sidebar.classList.add(
            "sidebar-open"
        );

    }


    if (overlay) {

        overlay.classList.add(
            "overlay-visible"
        );

    }


    document.body.classList.add(
        "sidebar-menu-open"
    );

}


/* ==========================================================
   CLOSE SIDEBAR
========================================================== */

function closePublisherWebsitesSidebar() {

    const sidebar =
        document.getElementById("dashboardSidebar");

    const overlay =
        document.getElementById("sidebarOverlay");


    if (sidebar) {

        sidebar.classList.remove(
            "sidebar-open"
        );

    }


    if (overlay) {

        overlay.classList.remove(
            "overlay-visible"
        );

    }


    document.body.classList.remove(
        "sidebar-menu-open"
    );

}


/* ==========================================================
   INITIALIZE SIDEBAR
========================================================== */

function initializePublisherWebsitesSidebar() {

    const menuButton =
        document.getElementById(
            "mobileMenuButton"
        );

    const closeButton =
        document.getElementById(
            "sidebarCloseButton"
        );

    const overlay =
        document.getElementById(
            "sidebarOverlay"
        );


    if (menuButton) {

        menuButton.addEventListener(
            "click",
            openPublisherWebsitesSidebar
        );

    }


    if (closeButton) {

        closeButton.addEventListener(
            "click",
            closePublisherWebsitesSidebar
        );

    }


    if (overlay) {

        overlay.addEventListener(
            "click",
            closePublisherWebsitesSidebar
        );

    }


    const navigationLinks =
        document.querySelectorAll(
            ".dashboard-navigation a"
        );


    navigationLinks.forEach(
        function (link) {

            link.addEventListener(
                "click",
                closePublisherWebsitesSidebar
            );

        }
    );


    document.addEventListener(
        "keydown",
        function (event) {

            if (event.key === "Escape") {

                closePublisherWebsitesSidebar();

            }

        }
    );

}


/* ==========================================================
   SET PUBLISHER INFORMATION
========================================================== */

function setPublisherWebsitesProfile(
    profile
) {

    if (!profile) {
        return;
    }


    const displayName =
        profile.displayName ||
        profile.email ||
        "Publisher";


    const firstLetter =
        displayName
            .trim()
            .charAt(0)
            .toUpperCase() ||
        "P";


    const sidebarName =
        document.getElementById(
            "sidebarProfileName"
        );

    const sidebarAvatar =
        document.getElementById(
            "sidebarProfileAvatar"
        );

    const headerName =
        document.getElementById(
            "headerProfileName"
        );

    const headerAvatar =
        document.getElementById(
            "headerProfileAvatar"
        );


    if (sidebarName) {

        sidebarName.textContent =
            displayName;

    }


    if (sidebarAvatar) {

        sidebarAvatar.textContent =
            firstLetter;

    }


    if (headerName) {

        headerName.textContent =
            displayName;

    }


    if (headerAvatar) {

        headerAvatar.textContent =
            firstLetter;

    }

}


/* ==========================================================
   SHOW LOADING
========================================================== */

function showWebsiteLoading() {

    const loading =
        document.getElementById(
            "websiteLoading"
        );

    const list =
        document.getElementById(
            "websiteList"
        );

    const empty =
        document.getElementById(
            "websiteEmptyState"
        );

    const error =
        document.getElementById(
            "websiteErrorState"
        );


    if (loading) {

        loading.hidden = false;

    }


    if (list) {

        list.hidden = true;

    }


    if (empty) {

        empty.hidden = true;

    }


    if (error) {

        error.hidden = true;

    }

}


/* ==========================================================
   SHOW EMPTY
========================================================== */

function showWebsiteEmpty() {

    const loading =
        document.getElementById(
            "websiteLoading"
        );

    const list =
        document.getElementById(
            "websiteList"
        );

    const empty =
        document.getElementById(
            "websiteEmptyState"
        );

    const error =
        document.getElementById(
            "websiteErrorState"
        );


    if (loading) {

        loading.hidden = true;

    }


    if (list) {

        list.hidden = true;

    }


    if (empty) {

        empty.hidden = false;

    }


    if (error) {

        error.hidden = true;

    }

}


/* ==========================================================
   SHOW LIST
========================================================== */

function showWebsiteList() {

    const loading =
        document.getElementById(
            "websiteLoading"
        );

    const list =
        document.getElementById(
            "websiteList"
        );

    const empty =
        document.getElementById(
            "websiteEmptyState"
        );

    const error =
        document.getElementById(
            "websiteErrorState"
        );


    if (loading) {

        loading.hidden = true;

    }


    if (list) {

        list.hidden = false;

    }


    if (empty) {

        empty.hidden = true;

    }


    if (error) {

        error.hidden = true;

    }

}


/* ==========================================================
   SHOW ERROR
========================================================== */

function showWebsiteError(
    message
) {

    const loading =
        document.getElementById(
            "websiteLoading"
        );

    const list =
        document.getElementById(
            "websiteList"
        );

    const empty =
        document.getElementById(
            "websiteEmptyState"
        );

    const error =
        document.getElementById(
            "websiteErrorState"
        );

    const errorMessage =
        document.getElementById(
            "websiteErrorMessage"
        );


    if (loading) {

        loading.hidden = true;

    }


    if (list) {

        list.hidden = true;

    }


    if (empty) {

        empty.hidden = true;

    }


    if (error) {

        error.hidden = false;

    }


    if (errorMessage) {

        errorMessage.textContent =
            message ||
            "Something went wrong while loading your websites.";

    }

}


/* ==========================================================
   FORMAT DATE
========================================================== */

function formatWebsiteDate(
    value
) {

    if (!value) {

        return "Date unavailable";

    }


    let date;


    if (
        value &&
        typeof value.toDate === "function"
    ) {

        date = value.toDate();

    } else {

        date = new Date(value);

    }


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return "Date unavailable";

    }


    return new Intl.DateTimeFormat(
        "en",
        {
            year: "numeric",
            month: "short",
            day: "numeric"
        }
    ).format(date);

}


/* ==========================================================
   NORMALIZE STATUS
========================================================== */

function normalizeWebsiteStatus(
    status
) {

    const normalized =
        String(
            status || "pending"
        )
        .trim()
        .toLowerCase();


    const allowedStatuses = [
        "approved",
        "pending",
        "rejected",
        "suspended"
    ];


    if (
        allowedStatuses.includes(
            normalized
        )
    ) {

        return normalized;

    }


    return "pending";

}


/* ==========================================================
   LOAD WEBSITES
========================================================== */

async function loadPublisherWebsites(
    uid
) {

    if (!uid) {

        throw new Error(
            "Publisher account could not be identified."
        );

    }


    const websitesReference =
        collection(
            db,
            "publishers",
            uid,
            "websites"
        );


    const websitesQuery =
        query(
            websitesReference,
            orderBy(
                "createdAt",
                "desc"
            )
        );


    const snapshot =
        await getDocs(
            websitesQuery
        );


    const websites = [];


    snapshot.forEach(
        function (websiteDocument) {

            const data =
                websiteDocument.data();


            websites.push({

                id:
                    websiteDocument.id,

                ...data

            });

        }
    );


    return websites;

}


/* ==========================================================
   UPDATE SUMMARY
========================================================== */

function updateWebsiteSummary(
    websites
) {

    const total =
        websites.length;


    const approved =
        websites.filter(
            function (website) {

                return normalizeWebsiteStatus(
                    website.status
                ) === "approved";

            }
        ).length;


    const pending =
        websites.filter(
            function (website) {

                return normalizeWebsiteStatus(
                    website.status
                ) === "pending";

            }
        ).length;


    const placements =
        websites.reduce(
            function (totalCount, website) {

                const count =
                    Number(
                        website.activePlacements ||
                        website.placementsCount ||
                        0
                    );


                return (
                    totalCount +
                    (
                        Number.isFinite(count)
                            ? count
                            : 0
                    )
                );

            },
            0
        );


    const totalElement =
        document.getElementById(
            "totalWebsites"
        );

    const approvedElement =
        document.getElementById(
            "approvedWebsites"
        );

    const pendingElement =
        document.getElementById(
            "pendingWebsites"
        );

    const placementsElement =
        document.getElementById(
            "totalPlacements"
        );


    if (totalElement) {

        totalElement.textContent =
            total;

    }


    if (approvedElement) {

        approvedElement.textContent =
            approved;

    }


    if (pendingElement) {

        pendingElement.textContent =
            pending;

    }


    if (placementsElement) {

        placementsElement.textContent =
            placements;

    }

}


/* ==========================================================
   CREATE WEBSITE CARD
========================================================== */

function createWebsiteCard(
    website
) {

    const card =
        document.createElement(
            "article"
        );


    card.className =
        "website-card";


    const status =
        normalizeWebsiteStatus(
            website.status
        );


    const websiteName =
        website.name ||
        website.websiteName ||
        "Unnamed Website";


    const domain =
        website.domain ||
        website.url ||
        "Domain not provided";


    const category =
        website.category ||
        "Not specified";


    const activePlacements =
        Number(
            website.activePlacements ||
            website.placementsCount ||
            0
        );


    const createdAt =
        website.createdAt;


    const safePlacementCount =
        Number.isFinite(
            activePlacements
        )
            ? activePlacements
            : 0;


    card.innerHTML = `

        <div class="website-card-header">

            <div class="website-card-title">

                <h3>
                    ${escapeWebsiteHTML(websiteName)}
                </h3>

                <span class="website-domain">
                    ${escapeWebsiteHTML(domain)}
                </span>

            </div>

            <span class="website-status ${status}">
                ${escapeWebsiteHTML(status)}
            </span>

        </div>


        <div class="website-details">

            <div class="website-detail">

                <span>
                    Category
                </span>

                <strong>
                    ${escapeWebsiteHTML(category)}
                </strong>

            </div>


            <div class="website-detail">

                <span>
                    Active placements
                </span>

                <strong>
                    ${safePlacementCount}
                </strong>

            </div>


            <div class="website-detail">

                <span>
                    Impressions
                </span>

                <strong>
                    ${formatWebsiteNumber(
                        website.impressions
                    )}
                </strong>

            </div>


            <div class="website-detail">

                <span>
                    Clicks
                </span>

                <strong>
                    ${formatWebsiteNumber(
                        website.clicks
                    )}
                </strong>

            </div>

        </div>


        <div class="website-card-footer">

            <span class="website-added-date">

                Added
                ${formatWebsiteDate(createdAt)}

            </span>


            <a
                href="publisher-placements.html?website=${encodeURIComponent(
                    website.id
                )}"
                class="website-manage-link"
            >
                Manage placements →
            </a>

        </div>

    `;


    return card;

}


/* ==========================================================
   ESCAPE HTML
========================================================== */

function escapeWebsiteHTML(
    value
) {

    return String(
        value ?? ""
    )
    .replace(
        /&/g,
        "&amp;"
    )
    .replace(
        /</g,
        "&lt;"
    )
    .replace(
        />/g,
        "&gt;"
    )
    .replace(
        /"/g,
        "&quot;"
    )
    .replace(
        /'/g,
        "&#039;"
    );

}


/* ==========================================================
   FORMAT NUMBER
========================================================== */

function formatWebsiteNumber(
    value
) {

    const number =
        Number(value || 0);


    if (
        !Number.isFinite(number)
    ) {

        return "0";

    }


    return new Intl.NumberFormat(
        "en-US"
    ).format(number);

}


/* ==========================================================
   RENDER WEBSITES
========================================================== */

function renderPublisherWebsites(
    websites
) {

    const list =
        document.getElementById(
            "websiteList"
        );


    if (!list) {
        return;
    }


    list.innerHTML = "";


    if (!websites.length) {

        showWebsiteEmpty();

        return;

    }


    const fragment =
        document.createDocumentFragment();


    websites.forEach(
        function (website) {

            const card =
                createWebsiteCard(
                    website
                );


            fragment.appendChild(
                card
            );

        }
    );


    list.appendChild(
        fragment
    );


    showWebsiteList();

}


/* ==========================================================
   APPLY FILTERS
========================================================== */

function applyWebsiteFilters() {

    const searchInput =
        document.getElementById(
            "websiteSearch"
        );

    const statusFilter =
        document.getElementById(
            "websiteStatusFilter"
        );


    const searchTerm =
        (
            searchInput?.value ||
            ""
        )
        .trim()
        .toLowerCase();


    const selectedStatus =
        statusFilter?.value ||
        "all";


    filteredWebsites =
        publisherWebsites.filter(
            function (website) {

                const name =
                    String(
                        website.name ||
                        website.websiteName ||
                        ""
                    ).toLowerCase();


                const domain =
                    String(
                        website.domain ||
                        website.url ||
                        ""
                    ).toLowerCase();


                const category =
                    String(
                        website.category ||
                        ""
                    ).toLowerCase();


                const status =
                    normalizeWebsiteStatus(
                        website.status
                    );


                const matchesSearch =
                    !searchTerm ||
                    name.includes(
                        searchTerm
                    ) ||
                    domain.includes(
                        searchTerm
                    ) ||
                    category.includes(
                        searchTerm
                    );


                const matchesStatus =
                    selectedStatus === "all" ||
                    status === selectedStatus;


                return (
                    matchesSearch &&
                    matchesStatus
                );

            }
        );


    if (!filteredWebsites.length) {

        renderFilteredEmptyState();

        return;

    }


    renderPublisherWebsites(
        filteredWebsites
    );

}


/* ==========================================================
   FILTERED EMPTY STATE
========================================================== */

function renderFilteredEmptyState() {

    const list =
        document.getElementById(
            "websiteList"
        );


    const loading =
        document.getElementById(
            "websiteLoading"
        );

    const empty =
        document.getElementById(
            "websiteEmptyState"
        );

    const error =
        document.getElementById(
            "websiteErrorState"
        );


    if (loading) {

        loading.hidden = true;

    }


    if (empty) {

        empty.hidden = true;

    }


    if (error) {

        error.hidden = true;

    }


    if (!list) {
        return;
    }


    list.hidden = false;


    list.innerHTML = `

        <div class="website-empty-state">

            <div class="empty-state-icon">
                ⌕
            </div>

            <h3>
                No matching websites
            </h3>

            <p>
                We couldn't find a website matching your
                current search or status filter.
            </p>

        </div>

    `;

}


/* ==========================================================
   INITIALIZE SEARCH
========================================================== */

function initializeWebsiteFilters() {

    const searchInput =
        document.getElementById(
            "websiteSearch"
        );

    const statusFilter =
        document.getElementById(
            "websiteStatusFilter"
        );


    if (searchInput) {

        searchInput.addEventListener(
            "input",
            applyWebsiteFilters
        );

    }


    if (statusFilter) {

        statusFilter.addEventListener(
            "change",
            applyWebsiteFilters
        );

    }

}


/* ==========================================================
   INITIALIZE RETRY
========================================================== */

function initializeWebsiteRetry(
    uid
) {

    const retryButton =
        document.getElementById(
            "retryWebsiteButton"
        );


    if (!retryButton) {
        return;
    }


    retryButton.addEventListener(
        "click",
        async function () {

            retryButton.disabled = true;

            showWebsiteLoading();


            try {

                publisherWebsites =
                    await loadPublisherWebsites(
                        uid
                    );


                updateWebsiteSummary(
                    publisherWebsites
                );


                filteredWebsites =
                    [...publisherWebsites];


                if (
                    publisherWebsites.length
                ) {

                    renderPublisherWebsites(
                        publisherWebsites
                    );

                } else {

                    showWebsiteEmpty();

                }


            } catch (error) {

                console.error(
                    "Retry loading websites failed:",
                    error
                );


                showWebsiteError(
                    getWebsiteErrorMessage(
                        error
                    )
                );

            } finally {

                retryButton.disabled =
                    false;

            }

        }
    );

}


/* ==========================================================
   WEBSITE ERROR MESSAGE
========================================================== */

function getWebsiteErrorMessage(
    error
) {

    if (!error) {

        return "Unable to load your websites.";

    }


    if (
        error.code ===
        "permission-denied"
    ) {

        return (
            "You do not have permission to view these websites. " +
            "Please check your publisher account permissions."
        );

    }


    if (
        error.code ===
        "failed-precondition"
    ) {

        return (
            "The website database query needs to be configured. " +
            "Please try again."
        );

    }


    if (
        error.code ===
        "unavailable"
    ) {

        return (
            "Firebase is temporarily unavailable. " +
            "Please check your internet connection and try again."
        );

    }


    return (
        error.message ||
        "Unable to load your websites."
    );

}


/* ==========================================================
   INITIALIZE LOGOUT
========================================================== */

function initializePublisherWebsitesLogout() {

    const logoutButton =
        document.getElementById(
            "logoutButton"
        );


    if (!logoutButton) {
        return;
    }


    logoutButton.addEventListener(
        "click",
        async function () {

            logoutButton.disabled =
                true;


            try {

                await logoutUser();


                window.location.href =
                    "login.html";


            } catch (error) {

                console.error(
                    "Publisher logout failed:",
                    error
                );


                logoutButton.disabled =
                    false;

            }

        }
    );

}


/* ==========================================================
   INITIALIZE PUBLISHER WEBSITES
========================================================== */

async function initializePublisherWebsites() {

    showWebsiteLoading();


    try {

        /* ==================================================
           AUTHENTICATE PUBLISHER
        ================================================== */

        const authResult =
            await requireZongoRole(
                "publisher"
            );


        if (!authResult) {

            return;

        }


        /* ==================================================
           PROFILE
        ================================================== */

        setPublisherWebsitesProfile(
            authResult.profile
        );


        /* ==================================================
           SIDEBAR
        ================================================== */

        initializePublisherWebsitesSidebar();


        /* ==================================================
           LOGOUT
        ================================================== */

        initializePublisherWebsitesLogout();


        /* ==================================================
           SEARCH + FILTER
        ================================================== */

        initializeWebsiteFilters();


        /* ==================================================
           LOAD FIRESTORE WEBSITES
        ================================================== */

        publisherWebsites =
            await loadPublisherWebsites(
                authResult.user.uid
            );


        filteredWebsites =
            [...publisherWebsites];


        /* ==================================================
           UPDATE SUMMARY
        ================================================== */

        updateWebsiteSummary(
            publisherWebsites
        );


        /* ==================================================
           RENDER
        ================================================== */

        if (
            publisherWebsites.length
        ) {

            renderPublisherWebsites(
                publisherWebsites
            );

        } else {

            showWebsiteEmpty();

        }


        /* ==================================================
           RETRY
        ================================================== */

        initializeWebsiteRetry(
            authResult.user.uid
        );


    } catch (error) {

        console.error(
            "Publisher websites initialization failed:",
            error
        );


        showWebsiteError(
            getWebsiteErrorMessage(
                error
            )
        );

    }

}


/* ==========================================================
   EXPORT
========================================================== */

export {
    initializePublisherWebsites
};

