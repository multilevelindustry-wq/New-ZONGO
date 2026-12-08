/* ==========================================================
   ADREACH AD SERVING SCRIPT
========================================================== */


/*
    This file is loaded by publisher websites.

    Example generated publisher code:

    <div
        class="adreach-ad"
        data-adreach-publisher="PUBLISHER_UID"
        data-adreach-website="WEBSITE_ID"
        data-adreach-placement="PLACEMENT_ID"
        data-adreach-ad="AD_ID"
        data-adreach-format="display"
        data-adreach-size="300x250"
    ></div>

    <script
        async
        src="https://YOUR-ADREACH-DOMAIN.com/ad.js"
    ></script>
*/


/* ==========================================================
   CONFIGURATION
========================================================== */

const ADREACH_CONFIG = {

    /*
        Replace this with your real Zongo domain
        when the domain is ready.
    */

    apiBaseUrl:
        "https://YOUR-ADREACH-DOMAIN.com",

    /*
        Maximum number of ads one page can request.
    */

    maxAdsPerPage: 10,

    /*
        Minimum delay before an impression is recorded.
    */

    impressionDelay: 1000,

    /*
        Prevent the same container from being
        initialized more than once.
    */

    initializedAttribute:
        "data-adreach-initialized"

};



/* ==========================================================
   GLOBAL STATE
========================================================== */

const ZongoState = {

    initializedContainers:
        new WeakSet(),

    observedContainers:
        new WeakSet(),

    visibleContainers:
        new WeakSet(),

    recordedImpressions:
        new Set(),

    recordedClicks:
        new Set()

};



/* ==========================================================
   SAFE ATTRIBUTE READER
========================================================== */

function getAdAttribute(
    element,
    attribute
) {

    if (!element) {

        return "";

    }


    return (
        element.getAttribute(
            attribute
        ) || ""
    ).trim();

}



/* ==========================================================
   GET PUBLISHER DATA
========================================================== */

function getPublisherAdData(
    element
) {

    return {

        publisherId:
            getAdAttribute(
                element,
                "data-adreach-publisher"
            ),

        websiteId:
            getAdAttribute(
                element,
                "data-adreach-website"
            ),

        placementId:
            getAdAttribute(
                element,
                "data-adreach-placement"
            ),

        adId:
            getAdAttribute(
                element,
                "data-adreach-ad"
            ),

        format:
            getAdAttribute(
                element,
                "data-adreach-format"
            ) || "responsive",

        size:
            getAdAttribute(
                element,
                "data-adreach-size"
            ) || "responsive"

    };

}



/* ==========================================================
   VALIDATE AD DATA
========================================================== */

function validatePublisherAdData(
    data
) {

    if (!data.publisherId) {

        return false;

    }


    if (!data.websiteId) {

        return false;

    }


    if (!data.placementId) {

        return false;

    }


    if (!data.adId) {

        return false;

    }


    return true;

}



/* ==========================================================
   CREATE REQUEST ID
========================================================== */

function createRequestId() {

    return (

        "req_" +

        Date.now().toString(36) +

        "_" +

        Math.random()
            .toString(36)
            .substring(2, 10)

    );

}



/* ==========================================================
   API REQUEST
========================================================== */

async function requestAd(
    data
) {

    const requestId =
        createRequestId();


    const payload = {

        requestId,

        publisherId:
            data.publisherId,

        websiteId:
            data.websiteId,

        placementId:
            data.placementId,

        adId:
            data.adId,

        format:
            data.format,

        size:
            data.size,

        pageUrl:
            window.location.href,

        pageTitle:
            document.title,

        referrer:
            document.referrer || "",

        viewportWidth:
            window.innerWidth,

        viewportHeight:
            window.innerHeight

    };


    /*
        This endpoint is the future Zongo ad
        decision endpoint.

        It can return something like:

        {
            success: true,
            ad: {
                campaignId: "...",
                creativeId: "...",
                advertiserId: "...",
                headline: "...",
                description: "...",
                imageUrl: "...",
                clickUrl: "...",
                format: "display"
            }
        }
    */


    const response =
        await fetch(
            `${ADREACH_CONFIG.apiBaseUrl}/api/ads/request`,
            {

                method: "POST",

                headers: {

                    "Content-Type":
                        "application/json"

                },

                body:
                    JSON.stringify(
                        payload
                    )

            }
        );


    if (!response.ok) {

        throw new Error(
            `Ad request failed: ${response.status}`
        );

    }


    return response.json();

}



/* ==========================================================
   CREATE FALLBACK MESSAGE
========================================================== */

function createNoAdMessage() {

    const element =
        document.createElement(
            "div"
        );


    element.className =
        "adreach-no-ad";


    element.textContent =
        "";


    element.setAttribute(
        "aria-hidden",
        "true"
    );


    return element;

}



/* ==========================================================
   ESCAPE HTML
========================================================== */

function escapeHTML(
    value
) {

    const element =
        document.createElement(
            "div"
        );


    element.textContent =
        value == null
            ? ""
            : String(value);


    return element.innerHTML;

}



/* ==========================================================
   VALIDATE URL
========================================================== */

function getSafeUrl(
    value
) {

    if (!value) {

        return "";

    }


    try {

        const url =
            new URL(
                value,
                window.location.href
            );


        if (
            url.protocol !== "https:" &&
            url.protocol !== "http:"
        ) {

            return "";

        }


        return url.href;

    } catch {

        return "";

    }

}



/* ==========================================================
   CREATE DISPLAY AD
========================================================== */

function createDisplayAd(
    ad
) {

    const wrapper =
        document.createElement(
            "a"
        );


    wrapper.className =
        "adreach-display-ad";


    const clickUrl =
        getSafeUrl(
            ad.clickUrl
        );


    if (clickUrl) {

        wrapper.href =
            clickUrl;

        wrapper.target =
            "_blank";

        wrapper.rel =
            "noopener noreferrer sponsored";

    } else {

        wrapper.href =
            "#";

    }


    const imageUrl =
        getSafeUrl(
            ad.imageUrl
        );


    if (imageUrl) {

        const image =
            document.createElement(
                "img"
            );


        image.src =
            imageUrl;


        image.alt =
            ad.imageAlt ||
            ad.headline ||
            "Advertisement";


        image.loading =
            "lazy";


        image.referrerPolicy =
            "no-referrer";


        wrapper.appendChild(
            image
        );

    }


    if (
        ad.headline ||
        ad.description
    ) {

        const content =
            document.createElement(
                "div"
            );


        content.className =
            "adreach-display-content";


        if (ad.headline) {

            const headline =
                document.createElement(
                    "strong"
                );


            headline.textContent =
                ad.headline;


            content.appendChild(
                headline
            );

        }


        if (ad.description) {

            const description =
                document.createElement(
                    "span"
                );


            description.textContent =
                ad.description;


            content.appendChild(
                description
            );

        }


        wrapper.appendChild(
            content
        );

    }


    return wrapper;

}



/* ==========================================================
   CREATE NATIVE AD
========================================================== */

function createNativeAd(
    ad
) {

    const wrapper =
        document.createElement(
            "a"
        );


    wrapper.className =
        "adreach-native-ad";


    const clickUrl =
        getSafeUrl(
            ad.clickUrl
        );


    if (clickUrl) {

        wrapper.href =
            clickUrl;

        wrapper.target =
            "_blank";

        wrapper.rel =
            "noopener noreferrer sponsored";

    }


    const imageUrl =
        getSafeUrl(
            ad.imageUrl
        );


    if (imageUrl) {

        const image =
            document.createElement(
                "img"
            );


        image.src =
            imageUrl;


        image.alt =
            ad.imageAlt ||
            ad.headline ||
            "Advertisement";


        image.loading =
            "lazy";


        wrapper.appendChild(
            image
        );

    }


    const content =
        document.createElement(
            "div"
        );


    content.className =
        "adreach-native-content";


    const sponsored =
        document.createElement(
            "small"
        );


    sponsored.textContent =
        "Sponsored";


    content.appendChild(
        sponsored
    );


    if (ad.headline) {

        const headline =
            document.createElement(
                "strong"
            );


        headline.textContent =
            ad.headline;


        content.appendChild(
            headline
        );

    }


    if (ad.description) {

        const description =
            document.createElement(
                "p"
            );


        description.textContent =
            ad.description;


        content.appendChild(
            description
        );

    }


    wrapper.appendChild(
        content
    );


    return wrapper;

}



/* ==========================================================
   CREATE TEXT AD
========================================================== */

function createTextAd(
    ad
) {

    const wrapper =
        document.createElement(
            "a"
        );


    wrapper.className =
        "adreach-text-ad";


    const clickUrl =
        getSafeUrl(
            ad.clickUrl
        );


    if (clickUrl) {

        wrapper.href =
            clickUrl;

        wrapper.target =
            "_blank";

        wrapper.rel =
            "noopener noreferrer sponsored";

    }


    const label =
        document.createElement(
            "small"
        );


    label.textContent =
        "Sponsored";


    wrapper.appendChild(
        label
    );


    if (ad.headline) {

        const headline =
            document.createElement(
                "strong"
            );


        headline.textContent =
            ad.headline;


        wrapper.appendChild(
            headline
        );

    }


    if (ad.description) {

        const description =
            document.createElement(
                "span"
            );


        description.textContent =
            ad.description;


        wrapper.appendChild(
            description
        );

    }


    return wrapper;

}



/* ==========================================================
   RENDER AD
========================================================== */

function renderAd(
    container,
    ad,
    data
) {

    if (!container) {

        return;

    }


    container.innerHTML =
        "";


    let creative;


    switch (
        String(
            data.format || ad.format || "responsive"
        ).toLowerCase()
    ) {

        case "native":

            creative =
                createNativeAd(
                    ad
                );

            break;


        case "text":

            creative =
                createTextAd(
                    ad
                );

            break;


        case "display":

        case "responsive":

        default:

            creative =
                createDisplayAd(
                    ad
                );

            break;

    }


    if (!creative) {

        return;

    }


    container.appendChild(
        creative
    );


    container.setAttribute(
        "data-adreach-rendered",
        "true"
    );


    container.setAttribute(
        "data-adreach-campaign",
        ad.campaignId || ""
    );


    container.setAttribute(
        "data-adreach-creative",
        ad.creativeId || ""
    );


    attachClickTracking(
        creative,
        data,
        ad
    );

}



/* ==========================================================
   IMPRESSION TRACKING
========================================================== */

async function recordImpression(
    container,
    data,
    ad
) {

    const campaignId =
        ad.campaignId || "";


    const creativeId =
        ad.creativeId || "";


    const impressionKey =
        [
            data.adId,
            campaignId,
            creativeId
        ].join("_");


    if (
        ZongoState
            .recordedImpressions
            .has(impressionKey)
    ) {

        return;

    }


    ZongoState
        .recordedImpressions
        .add(
            impressionKey
        );


    const payload = {

        event:
            "impression",

        publisherId:
            data.publisherId,

        websiteId:
            data.websiteId,

        placementId:
            data.placementId,

        adId:
            data.adId,

        campaignId,

        creativeId,

        pageUrl:
            window.location.href,

        timestamp:
            Date.now()

    };


    try {

        await fetch(
            `${ADREACH_CONFIG.apiBaseUrl}/api/ads/impression`,
            {

                method: "POST",

                headers: {

                    "Content-Type":
                        "application/json"

                },

                body:
                    JSON.stringify(
                        payload
                    ),

                keepalive:
                    true

            }
        );

    } catch (error) {

        console.warn(
            "Zongo impression tracking failed.",
            error
        );

    }

}



/* ==========================================================
   CLICK TRACKING
========================================================== */

async function recordClick(
    data,
    ad
) {

    const campaignId =
        ad.campaignId || "";


    const creativeId =
        ad.creativeId || "";


    const clickKey =
        [
            data.adId,
            campaignId,
            creativeId
        ].join("_");


    if (
        ZongoState
            .recordedClicks
            .has(clickKey)
    ) {

        return;

    }


    ZongoState
        .recordedClicks
        .add(
            clickKey
        );


    const payload = {

        event:
            "click",

        publisherId:
            data.publisherId,

        websiteId:
            data.websiteId,

        placementId:
            data.placementId,

        adId:
            data.adId,

        campaignId,

        creativeId,

        pageUrl:
            window.location.href,

        timestamp:
            Date.now()

    };


    try {

        await fetch(
            `${ADREACH_CONFIG.apiBaseUrl}/api/ads/click`,
            {

                method: "POST",

                headers: {

                    "Content-Type":
                        "application/json"

                },

                body:
                    JSON.stringify(
                        payload
                    ),

                keepalive:
                    true

            }
        );

    } catch (error) {

        console.warn(
            "Zongo click tracking failed.",
            error
        );

    }

}



/* ==========================================================
   CLICK TRACKING HANDLER
========================================================== */

function attachClickTracking(
    creative,
    data,
    ad
) {

    if (!creative) {

        return;

    }


    creative.addEventListener(
        "click",
        () => {

            recordClick(
                data,
                ad
            );

        },
        {
            once: true
        }
    );

}



/* ==========================================================
   VISIBILITY TRACKING
========================================================== */

function observeAdVisibility(
    container,
    data,
    ad
) {

    if (
        ZongoState
            .observedContainers
            .has(container)
    ) {

        return;

    }


    ZongoState
        .observedContainers
        .add(
            container
        );


    if (
        !("IntersectionObserver" in window)
    ) {

        setTimeout(() => {

            recordImpression(
                container,
                data,
                ad
            );

        }, ADREACH_CONFIG.impressionDelay);

        return;

    }


    const observer =
        new IntersectionObserver(
            entries => {

                entries.forEach(
                    entry => {

                        if (
                            entry.isIntersecting &&
                            entry.intersectionRatio >= 0.5
                        ) {

                            if (
                                ZongoState
                                    .visibleContainers
                                    .has(container)
                            ) {

                                return;

                            }


                            ZongoState
                                .visibleContainers
                                .add(
                                    container
                                );


                            setTimeout(() => {

                                recordImpression(
                                    container,
                                    data,
                                    ad
                                );

                            }, ADREACH_CONFIG.impressionDelay);


                            observer.disconnect();

                        }

                    }
                );

            },
            {
                threshold: [
                    0.5
                ]
            }
        );


    observer.observe(
        container
    );

}


/* ==========================================================
   LOAD ONE AD
========================================================== */

async function loadAdContainer(
    container
) {

    if (!container) {

        return;

    }


    if (
        ZongoState
            .initializedContainers
            .has(container)
    ) {

        return;

    }


    ZongoState
        .initializedContainers
        .add(
            container
        );


    container.setAttribute(
        ADREACH_CONFIG.initializedAttribute,
        "true"
    );


    const data =
        getPublisherAdData(
            container
        );


    if (
        !validatePublisherAdData(
            data
        )
    ) {

        console.warn(
            "Invalid Zongo publisher ad configuration.",
            container
        );

        return;

    }


    container.setAttribute(
        "aria-label",
        "Advertisement"
    );


    try {

        const result =
            await requestAd(
                data
            );


        if (
            !result ||
            result.success !== true ||
            !result.ad
        ) {

            container.appendChild(
                createNoAdMessage()
            );

            return;

        }


        renderAd(
            container,
            result.ad,
            data
        );


        observeAdVisibility(
            container,
            data,
            result.ad
        );


    } catch (error) {

        console.warn(
            "Zongo could not load an advertisement.",
            error
        );


        container.appendChild(
            createNoAdMessage()
        );

    }

}



/* ==========================================================
   FIND AD CONTAINERS
========================================================== */

function findAdContainers() {

    return Array.from(
        document.querySelectorAll(
            ".adreach-ad"
        )
    );

}



/* ==========================================================
   INITIALIZE AD CONTAINERS
========================================================== */

function initializeAdContainers() {

    const containers =
        findAdContainers();


    if (!containers.length) {

        return;

    }


    const limitedContainers =
        containers.slice(
            0,
            ADREACH_CONFIG.maxAdsPerPage
        );


    limitedContainers.forEach(
        container => {

            loadAdContainer(
                container
            );

        }
    );

}



/* ==========================================================
   OBSERVE DOM FOR NEW ADS
========================================================== */

function initializeDynamicAdObserver() {

    if (
        !("MutationObserver" in window)
    ) {

        return;

    }


    const observer =
        new MutationObserver(
            mutations => {

                let foundNewAd =
                    false;


                mutations.forEach(
                    mutation => {

                        mutation.addedNodes
                            .forEach(
                                node => {

                                    if (
                                        node.nodeType !==
                                        Node.ELEMENT_NODE
                                    ) {

                                        return;

                                    }


                                    if (
                                        node.matches &&
                                        node.matches(
                                            ".adreach-ad"
                                        )
                                    ) {

                                        loadAdContainer(
                                            node
                                        );

                                        foundNewAd =
                                            true;

                                    }


                                    if (
                                        node.querySelectorAll
                                    ) {

                                        const children =
                                            node.querySelectorAll(
                                                ".adreach-ad"
                                            );


                                        children.forEach(
                                            child => {

                                                loadAdContainer(
                                                    child
                                                );

                                                foundNewAd =
                                                    true;

                                            }
                                        );

                                    }

                                }
                            );

                    }
                );


                if (foundNewAd) {

                    initializeAdContainers();

                }

            }
        );


    observer.observe(
        document.documentElement,
        {
            childList: true,
            subtree: true
        }
    );

}



/* ==========================================================
   LOAD ADREACH STYLES
========================================================== */

function injectZongoStyles() {

    if (
        document.getElementById(
            "adreach-ad-styles"
        )
    ) {

        return;

    }


    const style =
        document.createElement(
            "style"
        );


    style.id =
        "adreach-ad-styles";


    style.textContent = `

        .adreach-ad {
            display: block;
            width: 100%;
            max-width: 100%;
            margin: 0;
            padding: 0;
            overflow: hidden;
            box-sizing: border-box;
        }


        .adreach-display-ad,
        .adreach-native-ad,
        .adreach-text-ad {
            display: flex;
            width: 100%;
            max-width: 100%;
            box-sizing: border-box;
            overflow: hidden;
            text-decoration: none;
            cursor: pointer;
        }


        .adreach-display-ad {
            position: relative;
            flex-direction: column;
            background: #ffffff;
        }


        .adreach-display-ad img {
            display: block;
            width: 100%;
            max-width: 100%;
            height: auto;
            border: 0;
            object-fit: cover;
        }


        .adreach-display-content {
            display: flex;
            flex-direction: column;
            gap: 4px;
            padding: 10px;
            box-sizing: border-box;
        }


        .adreach-display-content strong {
            color: #111827;
            font-size: 14px;
            line-height: 1.35;
        }


        .adreach-display-content span {
            color: #6b7280;
            font-size: 12px;
            line-height: 1.45;
        }


        .adreach-native-ad {
            align-items: center;
            gap: 12px;
            padding: 10px;
            background: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
        }


        .adreach-native-ad img {
            width: 90px;
            height: 70px;
            flex-shrink: 0;
            object-fit: cover;
            border-radius: 6px;
        }


        .adreach-native-content {
            min-width: 0;
            display: flex;
            flex-direction: column;
            gap: 4px;
        }


        .adreach-native-content small,
        .adreach-text-ad small {
            color: #9ca3af;
            font-size: 10px;
        }


        .adreach-native-content strong {
            color: #111827;
            font-size: 14px;
            line-height: 1.35;
        }


        .adreach-native-content p {
            margin: 0;
            color: #6b7280;
            font-size: 12px;
            line-height: 1.4;
        }


        .adreach-text-ad {
            flex-direction: column;
            gap: 5px;
            padding: 12px;
            background: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
        }


        .adreach-text-ad strong {
            color: #111827;
            font-size: 15px;
            line-height: 1.35;
        }


        .adreach-text-ad span {
            color: #6b7280;
            font-size: 12px;
            line-height: 1.45;
        }

    `;


    document.head.appendChild(
        style
    );

}



/* ==========================================================
   INITIALIZE ADREACH
========================================================== */

function initializeZongoAds() {

    injectZongoStyles();

    initializeAdContainers();

    initializeDynamicAdObserver();

}



/* ==========================================================
   WAIT FOR DOM
========================================================== */

if (
    document.readyState ===
    "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        initializeZongoAds,
        {
            once: true
        }
    );

} else {

    initializeZongoAds();

}

