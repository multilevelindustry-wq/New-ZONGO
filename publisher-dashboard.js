/* ==========================================================
   PUBLISHER DASHBOARD
========================================================== */

import {
    requireZongoRole
} from "./role-auth.js";

import {
    logoutUser
} from "./auth.js";


/* ==========================================================
   OPEN SIDEBAR
========================================================== */

function openPublisherSidebar() {

    const sidebar = document.getElementById(
        "dashboardSidebar"
    );

    const overlay = document.getElementById(
        "sidebarOverlay"
    );

    if (sidebar) {
        sidebar.classList.add("sidebar-open");
    }

    if (overlay) {
        overlay.classList.add("overlay-visible");
    }

    document.body.classList.add("sidebar-menu-open");
}


/* ==========================================================
   CLOSE SIDEBAR
========================================================== */

function closePublisherSidebar() {

    const sidebar = document.getElementById(
        "dashboardSidebar"
    );

    const overlay = document.getElementById(
        "sidebarOverlay"
    );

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

function initializePublisherSidebar() {

    const menuButton = document.getElementById(
        "mobileMenuButton"
    );

    const closeButton = document.getElementById(
        "sidebarCloseButton"
    );

    const overlay = document.getElementById(
        "sidebarOverlay"
    );

    if (menuButton) {

        menuButton.addEventListener(
            "click",
            openPublisherSidebar
        );

    }

    if (closeButton) {

        closeButton.addEventListener(
            "click",
            closePublisherSidebar
        );

    }

    if (overlay) {

        overlay.addEventListener(
            "click",
            closePublisherSidebar
        );

    }

    document.addEventListener(
        "keydown",
        function (event) {

            if (event.key === "Escape") {
                closePublisherSidebar();
            }

        }
    );

    const navigationLinks = document.querySelectorAll(
        ".dashboard-sidebar a"
    );

    navigationLinks.forEach(function (link) {

        link.addEventListener(
            "click",
            closePublisherSidebar
        );

    });

}


/* ==========================================================
   SET PUBLISHER INFORMATION
========================================================== */

function setPublisherInformation(profile) {

    const displayName =
        profile?.displayName ||
        profile?.email ||
        "Publisher";

    const email =
        profile?.email ||
        "";

    const avatarLetter =
        displayName
            .trim()
            .charAt(0)
            .toUpperCase() ||
        "P";

    const sidebarProfileName =
        document.getElementById(
            "sidebarProfileName"
        );

    const welcomeName =
        document.getElementById(
            "welcomeName"
        );

    const sidebarProfileAvatar =
        document.getElementById(
            "sidebarProfileAvatar"
        );

    if (sidebarProfileName) {
        sidebarProfileName.textContent = displayName;
    }

    if (welcomeName) {
        welcomeName.textContent = displayName;
    }

    if (sidebarProfileAvatar) {
        sidebarProfileAvatar.textContent = avatarLetter;
        sidebarProfileAvatar.setAttribute(
            "aria-label",
            `${displayName} profile`
        );
    }

    const emailElements = document.querySelectorAll(
        "[data-publisher-email]"
    );

    emailElements.forEach(function (element) {
        element.textContent = email;
    });

}


/* ==========================================================
   INITIALIZE LOGOUT
========================================================== */

function initializePublisherLogout() {

    const logoutButton = document.getElementById(
        "logoutButton"
    );

    if (!logoutButton) {
        return;
    }

    logoutButton.addEventListener(
        "click",
        async function () {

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
   INITIALIZE PUBLISHER DASHBOARD
========================================================== */

async function initializePublisherDashboard() {

    const authResult =
        await requireZongoRole("publisher");

    if (!authResult) {
        return;
    }

    setPublisherInformation(
        authResult.profile
    );

    initializePublisherSidebar();

    initializePublisherLogout();

}


/* ==========================================================
   EXPORT
========================================================== */

export {
    initializePublisherDashboard
};

