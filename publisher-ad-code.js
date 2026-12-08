/* ==========================================================
   PUBLISHER AD CODE
   ADREACH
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

let selectedPlacement = null;



/* ==========================================================
   ELEMENT HELPER
========================================================== */

function getAdCodeElement(id) {

    return document.getElementById(id);

}



/* ==========================================================
   SIDEBAR
========================================================== */

function openPublisherAdCodeSidebar() {

    const sidebar =
        getAdCodeElement("dashboardSidebar");

    const overlay =
        getAdCodeElement("sidebarOverlay");


    if (sidebar) {

        sidebar.classList.add("sidebar-open");

    }


    if (overlay) {

        overlay.classList.add("overlay-visible");

    }


    document.body.classList.add(
        "sidebar-menu-open"
    );

}



/* ==========================================================
   CLOSE SIDEBAR
========================================================== */

function closePublisherAdCodeSidebar() {

    const sidebar =
        getAdCodeElement("dashboardSidebar");

    const overlay =
        getAdCodeElement("sidebarOverlay");


    if (sidebar) {

        sidebar.classList.remove("sidebar-open");

    }


    if (overlay) {

        overlay.classList.remove("overlay-visible");

    }


    document.body.classList.remove(
        "sidebar-menu-open"
    );

}



/* ==========================================================
   INITIALIZE SIDEBAR
========================================================== */

function initializePublisherAdCodeSidebar() {

    const mobileMenuButton =
        getAdCodeElement("mobileMenuButton");

    const closeButton =
        getAdCodeElement("sidebarCloseButton");

    const overlay =
        getAdCodeElement("sidebarOverlay");


    if (mobileMenuButton) {

        mobileMenuButton.addEventListener(
            "click",
            openPublisherAdCodeSidebar
        );

    }


    if (closeButton) {

        closeButton.addEventListener(
            "click",
            closePublisherAdCodeSidebar
        );

    }


    if (overlay) {

        overlay.addEventListener(
            "click",
            closePublisherAdCodeSidebar
        );

    }


    document
        .querySelectorAll(
            ".sidebar-navigation a"
        )
        .forEach(link => {

            link.addEventListener(
                "click",
                closePublisherAdCodeSidebar
            );

        });

}



/* ==========================================================
   SET PUBLISHER INFORMATION
========================================================== */

function setPublisherAdCodeProfile(profile) {

    if (!profile) {

        return;

    }


    const displayName =
        profile.displayName ||
        "Publisher";


    const avatarLetter =
        displayName
            .trim()
            .charAt(0)
            .toUpperCase() ||
        "P";


    const sidebarName =
        getAdCodeElement(
            "sidebarProfileName"
        );


    const sidebarAvatar =
        getAdCodeElement(
            "sidebarProfileAvatar"
        );


    const headerName =
        getAdCodeElement(
            "headerProfileName"
        );


    const headerAvatar =
        getAdCodeElement(
            "headerProfileAvatar"
        );


    if (sidebarName) {

        sidebarName.textContent =
            displayName;

    }


    if (sidebarAvatar) {

        sidebarAvatar.textContent =
            avatarLetter;

    }


    if (headerName) {

        headerName.textContent =
            displayName;

    }


    if (headerAvatar) {

        headerAvatar.textContent =
            avatarLetter;

    }

}



/* ==========================================================
   SHOW FORM MESSAGE
========================================================== */

function showAdCodeFormMessage(
    message,
    type = "info"
) {

    const messageElement =
        getAdCodeElement("formMessage");


    if (!messageElement) {

        return;

    }


    messageElement.textContent =
        message;


    messageElement.className =
        "form-message " + type;

}



/* ==========================================================
   HIDE FORM MESSAGE
========================================================== */

function hideAdCodeFormMessage() {

    const messageElement =
        getAdCodeElement("formMessage");


    if (!messageElement) {

        return;

    }


    messageElement.textContent = "";

    messageElement.className =
        "form-message hidden";

}



/* ==========================================================
   CLEAR FIELD ERRORS
========================================================== */

function clearAdCodeErrors() {

    const errorIds = [

        "websiteError",

        "placementError",

        "adFormatError"

    ];


    errorIds.forEach(id => {

        const element =
            getAdCodeElement(id);


        if (element) {

            element.textContent = "";

        }

    });

}



/* ==========================================================
   SET FIELD ERROR
========================================================== */

function setAdCodeFieldError(
    id,
    message
) {

    const element =
        getAdCodeElement(id);


    if (element) {

        element.textContent =
            message;

    }

}



/* ==========================================================
   FORMAT PLACEMENT NAME
========================================================== */

function getPlacementName(placement) {

    return (
        placement.name ||
        placement.placementName ||
        placement.title ||
        "Ad Placement"
    );

}



/* ==========================================================
   FORMAT AD FORMAT
========================================================== */

function getAdFormatLabel(format) {

    const labels = {

        display:
            "Display Banner",

        responsive:
            "Responsive Display",

        native:
            "Native Advertisement",

        text:
            "Text Advertisement"

    };


    return (
        labels[format] ||
        format ||
        "Advertisement"
    );

}



/* ==========================================================
   FORMAT AD SIZE
========================================================== */

function getAdSizeLabel(size) {

    if (!size) {

        return "Responsive";

    }


    if (size === "responsive") {

        return "Responsive";

    }


    return size.replace(
        "x",
        " × "
    );

}



/* ==========================================================
   LOAD APPROVED WEBSITES
========================================================== */

async function loadPublisherApprovedWebsites(uid) {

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
            where(
                "status",
                "==",
                "approved"
            ),
            orderBy(
                "createdAt",
                "desc"
            )
        );


    const snapshot =
        await getDocs(websitesQuery);


    publisherWebsites =
        snapshot.docs.map(
            documentSnapshot => ({

                id:
                    documentSnapshot.id,

                ...documentSnapshot.data()

            })
        );


    return publisherWebsites;

}



/* ==========================================================
   RENDER WEBSITE OPTIONS
========================================================== */

function renderWebsiteOptions(websites) {

    const select =
        getAdCodeElement(
            "websiteSelect"
        );


    if (!select) {

        return;

    }


    select.innerHTML = "";


    const defaultOption =
        document.createElement("option");


    defaultOption.value = "";

    defaultOption.textContent =
        websites.length
            ? "Select an approved website"
            : "No approved websites available";


    select.appendChild(
        defaultOption
    );


    websites.forEach(website => {

        const option =
            document.createElement("option");


        option.value =
            website.id;


        const websiteName =
            website.name ||
            website.websiteName ||
            website.domain ||
            "Website";


        const domain =
            website.domain ||
            website.hostname ||
            "";


        option.textContent =
            domain &&
            domain !== websiteName

                ? `${websiteName} — ${domain}`

                : websiteName;


        select.appendChild(
            option
        );

    });


    select.disabled =
        websites.length === 0;

}



/* ==========================================================
   LOAD ACTIVE PLACEMENTS
========================================================== */

async function loadActivePlacements(
    uid,
    websiteId
) {

    const placementReference =
        collection(
            db,
            "publishers",
            uid,
            "websites",
            websiteId,
            "placements"
        );


    const placementQuery =
        query(
            placementReference,
            where(
                "status",
                "==",
                "active"
            ),
            orderBy(
                "createdAt",
                "desc"
            )
        );


    const snapshot =
        await getDocs(
            placementQuery
        );


    publisherPlacements =
        snapshot.docs.map(
            documentSnapshot => ({

                id:
                    documentSnapshot.id,

                ...documentSnapshot.data()

            })
        );


    return publisherPlacements;

}



/* ==========================================================
   RESET PLACEMENT SELECT
========================================================== */

function resetPlacementSelect(
    message = "Select a website first"
) {

    const select =
        getAdCodeElement(
            "placementSelect"
        );


    if (!select) {

        return;

    }


    select.innerHTML = "";


    const option =
        document.createElement("option");


    option.value = "";

    option.textContent =
        message;


    select.appendChild(
        option
    );


    select.disabled = true;

}



/* ==========================================================
   RENDER PLACEMENT OPTIONS
========================================================== */

function renderPlacementOptions(
    placements
) {

    const select =
        getAdCodeElement(
            "placementSelect"
        );


    if (!select) {

        return;

    }


    select.innerHTML = "";


    const defaultOption =
        document.createElement("option");


    defaultOption.value = "";


    defaultOption.textContent =
        placements.length
            ? "Select an active placement"
            : "No active placements available";


    select.appendChild(
        defaultOption
    );


    placements.forEach(placement => {

        const option =
            document.createElement("option");


        option.value =
            placement.id;


        const name =
            getPlacementName(
                placement
            );


        const format =
            placement.adFormat ||
            placement.format ||
            "";


        option.textContent =
            format

                ? `${name} — ${getAdFormatLabel(format)}`

                : name;


        select.appendChild(
            option
        );

    });


    select.disabled =
        placements.length === 0;

}



/* ==========================================================
   HANDLE WEBSITE CHANGE
========================================================== */

async function handleWebsiteChange() {

    const websiteSelect =
        getAdCodeElement(
            "websiteSelect"
        );


    const websiteId =
        websiteSelect
            ? websiteSelect.value
            : "";


    publisherPlacements = [];

    selectedWebsite = null;

    selectedPlacement = null;


    resetPlacementSelect(
        "Loading active placements..."
    );


    const generatedSection =
        getAdCodeElement(
            "generatedCodeSection"
        );


    if (generatedSection) {

        generatedSection.classList.add(
            "hidden"
        );

    }


    if (!websiteId) {

        resetPlacementSelect(
            "Select a website first"
        );

        return;

    }


    selectedWebsite =
        publisherWebsites.find(
            website =>
                website.id === websiteId
        );


    if (!selectedWebsite) {

        resetPlacementSelect(
            "Website not found"
        );

        return;

    }


    try {

        const placements =
            await loadActivePlacements(
                publisherUser.uid,
                websiteId
            );


        renderPlacementOptions(
            placements
        );


        if (!placements.length) {

            showAdCodeFormMessage(
                "This website does not have any active ad placements yet.",
                "info"
            );

        } else {

            hideAdCodeFormMessage();

        }

    } catch (error) {

        console.error(
            "Failed to load placements:",
            error
        );


        resetPlacementSelect(
            "Unable to load placements"
        );


        showAdCodeFormMessage(
            getAdCodeErrorMessage(
                error
            ),
            "error"
        );

    }

}



/* ==========================================================
   HANDLE PLACEMENT CHANGE
========================================================== */

function handlePlacementChange() {

    const placementSelect =
        getAdCodeElement(
            "placementSelect"
        );


    const placementId =
        placementSelect
            ? placementSelect.value
            : "";


    selectedPlacement = null;


    if (!placementId) {

        return;

    }


    selectedPlacement =
        publisherPlacements.find(
            placement =>
                placement.id === placementId
        );

}



/* ==========================================================
   VALIDATE FORM
========================================================== */

function validateAdCodeForm() {

    clearAdCodeErrors();

    let valid = true;


    const websiteSelect =
        getAdCodeElement(
            "websiteSelect"
        );


    const placementSelect =
        getAdCodeElement(
            "placementSelect"
        );


    const adFormat =
        getAdCodeElement(
            "adFormat"
        );


    const websiteId =
        websiteSelect
            ? websiteSelect.value
            : "";


    const placementId =
        placementSelect
            ? placementSelect.value
            : "";


    const format =
        adFormat
            ? adFormat.value
            : "";


    if (!websiteId) {

        setAdCodeFieldError(
            "websiteError",
            "Please select an approved website."
        );

        valid = false;

    }


    if (!placementId) {

        setAdCodeFieldError(
            "placementError",
            "Please select an active ad placement."
        );

        valid = false;

    }


    if (!format) {

        setAdCodeFieldError(
            "adFormatError",
            "Please select an ad format."
        );

        valid = false;

    }


    return valid;

}



/* ==========================================================
   GENERATE UNIQUE AD IDENTIFIER
========================================================== */

function generateAdIdentifier() {

    const randomPart =
        Math.random()
            .toString(36)
            .substring(2, 10);


    const timestamp =
        Date.now()
            .toString(36);


    return (
        "ar_" +
        timestamp +
        "_" +
        randomPart
    );

}



/* ==========================================================
   CREATE AD CODE
========================================================== */

function createAdCode({

    publisherId,

    websiteId,

    placementId,

    adFormat,

    adSize

}) {

    const adIdentifier =
        generateAdIdentifier();


    const code = `<div
    class="adreach-ad"
    data-adreach-publisher="${publisherId}"
    data-adreach-website="${websiteId}"
    data-adreach-placement="${placementId}"
    data-adreach-ad="${adIdentifier}"
    data-adreach-format="${adFormat}"
    data-adreach-size="${adSize}"
></div>

<script
    async
    src="https://YOUR-ADREACH-DOMAIN.com/ad.js"
></script>`;


    return code;

}



/* ==========================================================
   DISPLAY GENERATED CODE
========================================================== */

function displayGeneratedCode(
    code,
    website,
    placement,
    adFormat,
    adSize
) {

    const generatedSection =
        getAdCodeElement(
            "generatedCodeSection"
        );


    const codeElement =
        getAdCodeElement(
            "generatedAdCode"
        );


    if (codeElement) {

        codeElement.textContent =
            code;

    }


    if (generatedSection) {

        generatedSection.classList.remove(
            "hidden"
        );

    }


    const websiteNameElement =
        getAdCodeElement(
            "generatedWebsiteName"
        );


    const placementNameElement =
        getAdCodeElement(
            "generatedPlacementName"
        );


    const formatElement =
        getAdCodeElement(
            "generatedAdFormat"
        );


    const sizeElement =
        getAdCodeElement(
            "generatedAdSize"
        );


    if (websiteNameElement) {

        websiteNameElement.textContent =
            website.name ||
            website.websiteName ||
            website.domain ||
            "Website";

    }


    if (placementNameElement) {

        placementNameElement.textContent =
            getPlacementName(
                placement
            );

    }


    if (formatElement) {

        formatElement.textContent =
            getAdFormatLabel(
                adFormat
            );

    }


    if (sizeElement) {

        sizeElement.textContent =
            getAdSizeLabel(
                adSize
            );

    }


    generatedSection?.scrollIntoView({

        behavior: "smooth",

        block: "start"

    });

}



/* ==========================================================
   HANDLE GENERATE
========================================================== */

async function handleGenerateAdCode(
    event
) {

    event.preventDefault();


    hideAdCodeFormMessage();


    if (!validateAdCodeForm()) {

        return;

    }


    const websiteSelect =
        getAdCodeElement(
            "websiteSelect"
        );


    const placementSelect =
        getAdCodeElement(
            "placementSelect"
        );


    const adFormat =
        getAdCodeElement(
            "adFormat"
        );


    const adSize =
        getAdCodeElement(
            "adSize"
        );


    const websiteId =
        websiteSelect.value;


    const placementId =
        placementSelect.value;


    const format =
        adFormat.value;


    const size =
        adSize
            ? adSize.value
            : "responsive";


    const website =
        publisherWebsites.find(
            item =>
                item.id === websiteId
        );


    const placement =
        publisherPlacements.find(
            item =>
                item.id === placementId
        );


    if (!website) {

        showAdCodeFormMessage(
            "The selected website could not be found.",
            "error"
        );

        return;

    }


    if (!placement) {

        showAdCodeFormMessage(
            "The selected placement could not be found.",
            "error"
        );

        return;

    }


    if (
        String(
            placement.status || ""
        ).toLowerCase() !== "active"
    ) {

        showAdCodeFormMessage(
            "This placement is no longer active.",
            "error"
        );

        return;

    }


    if (
        String(
            website.status || ""
        ).toLowerCase() !== "approved"
    ) {

        showAdCodeFormMessage(
            "Ad code can only be generated for approved websites.",
            "error"
        );

        return;

    }


    setGenerateButtonLoading(
        true
    );


    try {

        const code =
            createAdCode({

                publisherId:
                    publisherUser.uid,

                websiteId:
                    website.id,

                placementId:
                    placement.id,

                adFormat:
                    format,

                adSize:
                    size

            });


        displayGeneratedCode(
            code,
            website,
            placement,
            format,
            size
        );


        showAdCodeFormMessage(
            "Ad code generated successfully.",
            "success"
        );


    } catch (error) {

        console.error(
            "Ad code generation error:",
            error
        );


        showAdCodeFormMessage(
            "Unable to generate the ad code. Please try again.",
            "error"
        );

    } finally {

        setGenerateButtonLoading(
            false
        );

    }

}



/* ==========================================================
   GENERATE BUTTON LOADING
========================================================== */

function setGenerateButtonLoading(
    loading
) {

    const button =
        getAdCodeElement(
            "generateCodeButton"
        );


    const buttonText =
        getAdCodeElement(
            "generateButtonText"
        );


    const loader =
        getAdCodeElement(
            "generateButtonLoader"
        );


    if (button) {

        button.disabled =
            loading;

    }


    if (buttonText) {

        buttonText.textContent =
            loading
                ? "Generating..."
                : "Generate Ad Code";

    }


    if (loader) {

        loader.classList.toggle(
            "hidden",
            !loading
        );

    }

}



/* ==========================================================
   COPY GENERATED CODE
========================================================== */

async function copyGeneratedAdCode() {

    const codeElement =
        getAdCodeElement(
            "generatedAdCode"
        );


    const copyButtonText =
        getAdCodeElement(
            "copyCodeButtonText"
        );


    const copyMessage =
        getAdCodeElement(
            "copyMessage"
        );


    if (!codeElement) {

        return;

    }


    const code =
        codeElement.textContent || "";


    if (!code) {

        return;

    }


    try {

        await navigator.clipboard.writeText(
            code
        );


        if (copyButtonText) {

            copyButtonText.textContent =
                "Copied!";

        }


        if (copyMessage) {

            copyMessage.textContent =
                "Ad code copied successfully.";

            copyMessage.classList.remove(
                "hidden"
            );

        }


        setTimeout(() => {

            if (copyButtonText) {

                copyButtonText.textContent =
                    "Copy Code";

            }

        }, 1800);


    } catch (error) {

        console.error(
            "Clipboard error:",
            error
        );


        fallbackCopyAdCode(
            code
        );

    }

}



/* ==========================================================
   FALLBACK COPY
========================================================== */

function fallbackCopyAdCode(
    code
) {

    const textarea =
        document.createElement(
            "textarea"
        );


    textarea.value =
        code;


    textarea.style.position =
        "fixed";

    textarea.style.left =
        "-9999px";


    document.body.appendChild(
        textarea
    );


    textarea.select();


    try {

        document.execCommand(
            "copy"
        );


        const copyButtonText =
            getAdCodeElement(
                "copyCodeButtonText"
            );


        const copyMessage =
            getAdCodeElement(
                "copyMessage"
            );


        if (copyButtonText) {

            copyButtonText.textContent =
                "Copied!";

        }


        if (copyMessage) {

            copyMessage.textContent =
                "Ad code copied successfully.";

            copyMessage.classList.remove(
                "hidden"
            );

        }


        setTimeout(() => {

            if (copyButtonText) {

                copyButtonText.textContent =
                    "Copy Code";

            }

        }, 1800);


    } catch (error) {

        console.error(
            "Fallback copy failed:",
            error
        );

    }


    document.body.removeChild(
        textarea
    );

}



/* ==========================================================
   INITIALIZE FORM
========================================================== */

function initializeAdCodeForm() {

    const form =
        getAdCodeElement(
            "adCodeForm"
        );


    const websiteSelect =
        getAdCodeElement(
            "websiteSelect"
        );


    const placementSelect =
        getAdCodeElement(
            "placementSelect"
        );


    const copyButton =
        getAdCodeElement(
            "copyCodeButton"
        );


    if (form) {

        form.addEventListener(
            "submit",
            handleGenerateAdCode
        );

    }


    if (websiteSelect) {

        websiteSelect.addEventListener(
            "change",
            handleWebsiteChange
        );

    }


    if (placementSelect) {

        placementSelect.addEventListener(
            "change",
            handlePlacementChange
        );

    }


    if (copyButton) {

        copyButton.addEventListener(
            "click",
            copyGeneratedAdCode
        );

    }

}



/* ==========================================================
   INITIALIZE LOGOUT
========================================================== */

function initializePublisherAdCodeLogout() {

    const logoutButton =
        getAdCodeElement(
            "logoutButton"
        );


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
                    "Logout failed:",
                    error
                );


                logoutButton.disabled =
                    false;

            }

        }
    );

}



/* ==========================================================
   ERROR MESSAGE
========================================================== */

function getAdCodeErrorMessage(
    error
) {

    if (!error) {

        return "Something went wrong. Please try again.";

    }


    const code =
        error.code || "";


    switch (code) {

        case "permission-denied":

            return (
                "You do not have permission to access these publisher resources."
            );


        case "failed-precondition":

            return (
                "Firebase needs an index for this query. Please create the required Firestore index."
            );


        case "unavailable":

            return (
                "Firebase is temporarily unavailable. Please check your connection and try again."
            );


        case "network-request-failed":

            return (
                "Network connection failed. Please check your internet connection."
            );


        default:

            return (
                "Unable to load your publisher data. Please try again."
            );

    }

}



/* ==========================================================
   INITIALIZE PAGE
========================================================== */

async function initializePublisherAdCode() {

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


        setPublisherAdCodeProfile(
            publisherProfile
        );


        initializePublisherAdCodeSidebar();

        initializeAdCodeForm();

        initializePublisherAdCodeLogout();


        showAdCodeFormMessage(
            "Loading your approved websites...",
            "info"
        );


        const websites =
            await loadPublisherApprovedWebsites(
                publisherUser.uid
            );


        renderWebsiteOptions(
            websites
        );


        if (!websites.length) {

            showAdCodeFormMessage(
                "You do not have any approved websites yet. Add a website and wait for approval before generating ad code.",
                "info"
            );

        } else {

            hideAdCodeFormMessage();

        }


    } catch (error) {

        console.error(
            "Publisher ad code initialization error:",
            error
        );


        showAdCodeFormMessage(
            getAdCodeErrorMessage(
                error
            ),
            "error"
        );

    }

}



/* ==========================================================
   EXPORT
========================================================== */

export {

    initializePublisherAdCode

};

