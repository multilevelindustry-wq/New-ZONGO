/* ==========================================================
   ADREACH ADVERTISER DASHBOARD
========================================================== */

import {
    requireZongoRole
} from "./role-auth.js";

import {
    logoutUser
} from "./auth.js";


/* ==========================================================
   DASHBOARD ELEMENTS
========================================================== */

const dashboardSidebar =
    document.getElementById(
        "dashboardSidebar"
    );

const sidebarOverlay =
    document.getElementById(
        "sidebarOverlay"
    );

const menuButton =
    document.getElementById(
        "menuButton"
    );

const logoutButton =
    document.getElementById(
        "logoutButton"
    );

const welcomeName =
    document.getElementById(
        "welcomeName"
    );

const headerName =
    document.getElementById(
        "headerName"
    );

const headerAvatar =
    document.getElementById(
        "headerAvatar"
    );


/* ==========================================================
   OPEN SIDEBAR
========================================================== */

function openAdvertiserSidebar() {

    dashboardSidebar.classList.add(
        "open"
    );

    sidebarOverlay.classList.add(
        "open"
    );

}


/* ==========================================================
   CLOSE SIDEBAR
========================================================== */

function closeAdvertiserSidebar() {

    dashboardSidebar.classList.remove(
        "open"
    );

    sidebarOverlay.classList.remove(
        "open"
    );

}


/* ==========================================================
   SET ADVERTISER INFORMATION
========================================================== */

function setAdvertiserInformation(
    profile
) {

    const displayName =
        profile?.displayName ||
        "Advertiser";


    welcomeName.textContent =
        displayName;


    headerName.textContent =
        displayName;


    const avatarLetter =
        displayName
            .trim()
            .charAt(0)
            .toUpperCase();


    headerAvatar.textContent =
        avatarLetter ||
        "A";

}


/* ==========================================================
   INITIALIZE SIDEBAR
========================================================== */

function initializeAdvertiserSidebar() {

    menuButton.addEventListener(
        "click",
        openAdvertiserSidebar
    );


    sidebarOverlay.addEventListener(
        "click",
        closeAdvertiserSidebar
    );


    /*
       Close mobile navigation after
       clicking a navigation link.
    */

    const navigationLinks =
        dashboardSidebar.querySelectorAll(
            ".dashboard-nav-link"
        );


    navigationLinks.forEach(
        (link) => {

            link.addEventListener(
                "click",
                closeAdvertiserSidebar
            );

        }
    );

}


/* ==========================================================
   INITIALIZE LOGOUT
========================================================== */

function initializeAdvertiserLogout() {

    logoutButton.addEventListener(
        "click",
        async () => {

            logoutButton.disabled =
                true;

            const originalHTML =
                logoutButton.innerHTML;

            logoutButton.textContent =
                "Logging out...";


            try {

                await logoutUser(
                    "login.html"
                );

            } catch (error) {

                console.error(
                    "Advertiser logout failed:",
                    error
                );

                logoutButton.disabled =
                    false;

                logoutButton.innerHTML =
                    originalHTML;

            }

        }
    );

}


/* ==========================================================
   INITIALIZE DASHBOARD
========================================================== */

async function initializeAdvertiserDashboard() {

    try {

        /*
           This performs:

           - Login check
           - Email verification
           - Profile check
           - Account status check
           - Advertiser role check
        */

        const authResult =
            await requireZongoRole(
                "advertiser"
            );


        /*
           If authentication fails,
           requireZongoRole() redirects
           the user and returns null.
        */

        if (!authResult) {

            return;

        }


        const {
            user,
            profile
        } =
            authResult;


        console.log(
            "Authenticated advertiser:",
            user.uid
        );


        console.log(
            "Advertiser profile:",
            profile
        );


        setAdvertiserInformation(
            profile
        );


        initializeAdvertiserSidebar();

        initializeAdvertiserLogout();


    } catch (error) {

        console.error(
            "Advertiser dashboard initialization failed:",
            error
        );

        window.location.href =
            "login.html";

    }

}


/* ==========================================================
   EXPORT
========================================================== */

export {

    initializeAdvertiserDashboard

};
