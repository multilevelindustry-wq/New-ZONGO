/* ==========================================================
   PUBLISHER EARNINGS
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
    query,
    orderBy,
    limit,
    getDocs
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


/* ==========================================================
   STATE
========================================================== */

let publisherUser = null;
let publisherProfile = null;

let allPublisherEarnings = [];

let selectedEarningsPeriod = "30";

let earningsChartInstance = null;


/* ==========================================================
   GET ELEMENT
========================================================== */

function getEarningsElement(id) {
    return document.getElementById(id);
}


/* ==========================================================
   SIDEBAR
========================================================== */

function initializeEarningsSidebar() {

    const dashboardApp =
        getEarningsElement("dashboardApp");

    const sidebarOverlay =
        getEarningsElement("sidebarOverlay");

    const dashboardSidebar =
        getEarningsElement("dashboardSidebar");

    const sidebarCloseButton =
        getEarningsElement("sidebarCloseButton");

    const mobileMenuButton =
        getEarningsElement("mobileMenuButton");


    if (
        !dashboardApp ||
        !dashboardSidebar
    ) {
        return;
    }


    function openSidebar() {

        dashboardApp.classList.add("sidebar-open");

        document.body.classList.add("sidebar-is-open");

    }


    function closeSidebar() {

        dashboardApp.classList.remove("sidebar-open");

        document.body.classList.remove("sidebar-is-open");

    }


    if (mobileMenuButton) {

        mobileMenuButton.addEventListener(
            "click",
            openSidebar
        );

    }


    if (sidebarCloseButton) {

        sidebarCloseButton.addEventListener(
            "click",
            closeSidebar
        );

    }


    if (sidebarOverlay) {

        sidebarOverlay.addEventListener(
            "click",
            closeSidebar
        );

    }


    dashboardSidebar
        .querySelectorAll(".navigation-item")
        .forEach(item => {

            item.addEventListener(
                "click",
                () => {

                    if (
                        window.innerWidth <= 900
                    ) {
                        closeSidebar();
                    }

                }
            );

        });


    window.addEventListener(
        "resize",
        () => {

            if (window.innerWidth > 900) {

                closeSidebar();

            }

        }
    );

}


/* ==========================================================
   PROFILE INITIAL
========================================================== */

function getPublisherInitial(profile) {

    if (!profile) {
        return "P";
    }


    const displayName =
        profile.displayName ||
        profile.name ||
        "";


    if (displayName.trim()) {

        return displayName
            .trim()
            .charAt(0)
            .toUpperCase();

    }


    const email =
        profile.email ||
        "";


    if (email) {

        return email
            .charAt(0)
            .toUpperCase();

    }


    return "P";

}


/* ==========================================================
   SET PROFILE INFORMATION
========================================================== */

function setPublisherProfileInformation() {

    const initial =
        getPublisherInitial(publisherProfile);


    const displayName =
        publisherProfile?.displayName ||
        publisherProfile?.name ||
        publisherUser?.displayName ||
        "Publisher";


    const sidebarAvatar =
        getEarningsElement("sidebarProfileAvatar");

    const sidebarName =
        getEarningsElement("sidebarProfileName");

    const headerAvatar =
        getEarningsElement("headerProfileAvatar");

    const headerName =
        getEarningsElement("headerProfileName");


    if (sidebarAvatar) {

        sidebarAvatar.textContent = initial;

    }


    if (headerAvatar) {

        headerAvatar.textContent = initial;

    }


    if (sidebarName) {

        sidebarName.textContent =
            displayName;

    }


    if (headerName) {

        headerName.textContent =
            displayName;

    }

}


/* ==========================================================
   NOTIFICATION
========================================================== */

function initializeEarningsNotifications() {

    const notificationButton =
        getEarningsElement("notificationButton");

    const notificationCount =
        getEarningsElement("notificationCount");


    if (!notificationButton) {
        return;
    }


    if (notificationCount) {

        notificationCount.classList.add(
            "hidden"
        );

    }


    notificationButton.addEventListener(
        "click",
        () => {

            notificationButton.blur();

        }
    );

}


/* ==========================================================
   FORMAT MONEY
========================================================== */

function formatEarningsMoney(value) {

    const amount =
        Number(value) || 0;


    return new Intl.NumberFormat(
        "en-US",
        {
            style: "currency",
            currency: "USD",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    ).format(amount);

}


/* ==========================================================
   FORMAT NUMBER
========================================================== */

function formatEarningsNumber(value) {

    return new Intl.NumberFormat(
        "en-US"
    ).format(
        Number(value) || 0
    );

}


/* ==========================================================
   FORMAT PERCENTAGE
========================================================== */

function formatEarningsPercentage(value) {

    const number =
        Number(value) || 0;


    return `${number.toFixed(2)}%`;

}


/* ==========================================================
   CONVERT FIRESTORE DATE
========================================================== */

function getEarningDate(earning) {

    if (!earning) {
        return null;
    }


    const createdAt =
        earning.createdAt;


    if (
        createdAt &&
        typeof createdAt.toDate === "function"
    ) {

        return createdAt.toDate();

    }


    if (
        createdAt instanceof Date
    ) {

        return createdAt;

    }


    if (
        typeof createdAt === "string" ||
        typeof createdAt === "number"
    ) {

        const date =
            new Date(createdAt);


        if (!Number.isNaN(date.getTime())) {

            return date;

        }

    }


    return null;

}


/* ==========================================================
   FORMAT DATE
========================================================== */

function formatEarningDate(date) {

    if (!date) {

        return "—";

    }


    return new Intl.DateTimeFormat(
        "en-US",
        {
            month: "short",
            day: "numeric",
            year: "numeric"
        }
    ).format(date);

}


/* ==========================================================
   GET EARNING AMOUNT
========================================================== */

function getEarningAmount(earning) {

    return Number(
        earning?.amount ??
        earning?.earnings ??
        earning?.publisherEarnings ??
        earning?.revenue ??
        0
    ) || 0;

}


/* ==========================================================
   GET IMPRESSIONS
========================================================== */

function getEarningImpressions(earning) {

    return Number(
        earning?.impressions ??
        earning?.impressionCount ??
        0
    ) || 0;

}


/* ==========================================================
   GET CLICKS
========================================================== */

function getEarningClicks(earning) {

    return Number(
        earning?.clicks ??
        earning?.clickCount ??
        0
    ) || 0;

}


/* ==========================================================
   GET EARNING TYPE
========================================================== */

function getEarningType(earning) {

    const type =
        String(
            earning?.type ||
            earning?.source ||
            "impression"
        )
        .toLowerCase();


    if (
        type.includes("click")
    ) {

        return "click";

    }


    if (
        type.includes("other")
    ) {

        return "other";

    }


    return "impression";

}


/* ==========================================================
   GET EARNING STATUS
========================================================== */

function getEarningStatus(earning) {

    return String(
        earning?.status ||
        "paid"
    )
    .toLowerCase();

}


/* ==========================================================
   CHECK IF EARNING IS VALID
========================================================== */

function isValidEarning(earning) {

    if (!earning) {
        return false;
    }


    const amount =
        getEarningAmount(earning);


    return (
        amount !== 0 ||
        getEarningImpressions(earning) > 0 ||
        getEarningClicks(earning) > 0
    );

}


/* ==========================================================
   LOAD EARNINGS
========================================================== */

async function loadPublisherEarnings() {

    if (!publisherUser) {
        return;
    }


    const earningsReference =
        collection(
            db,
            "publishers",
            publisherUser.uid,
            "earnings"
        );


    const earningsQuery =
        query(
            earningsReference,
            orderBy(
                "createdAt",
                "desc"
            ),
            limit(500)
        );


    try {

        const snapshot =
            await getDocs(
                earningsQuery
            );


        allPublisherEarnings =
            snapshot.docs
                .map(documentSnapshot => ({
                    id: documentSnapshot.id,
                    ...documentSnapshot.data()
                }))
                .filter(
                    isValidEarning
                );


    } catch (error) {

        console.error(
            "Failed to load publisher earnings:",
            error
        );


        /*
         * Fallback query without orderBy.
         * This helps when the createdAt ordering
         * index is not yet available.
         */

        try {

            const fallbackSnapshot =
                await getDocs(
                    query(
                        earningsReference,
                        limit(500)
                    )
                );


            allPublisherEarnings =
                fallbackSnapshot.docs
                    .map(documentSnapshot => ({
                        id: documentSnapshot.id,
                        ...documentSnapshot.data()
                    }))
                    .filter(
                        isValidEarning
                    )
                    .sort(
                        (a, b) => {

                            const dateA =
                                getEarningDate(a)?.getTime() ||
                                0;

                            const dateB =
                                getEarningDate(b)?.getTime() ||
                                0;


                            return dateB - dateA;

                        }
                    );


        } catch (fallbackError) {

            console.error(
                "Fallback earnings query failed:",
                fallbackError
            );


            allPublisherEarnings = [];

        }

    }

}


/* ==========================================================
   GET PERIOD START DATE
========================================================== */

function getPeriodStartDate(period) {

    const now =
        new Date();


    if (period === "7") {

        now.setDate(
            now.getDate() - 7
        );

        return now;

    }


    if (period === "30") {

        now.setDate(
            now.getDate() - 30
        );

        return now;

    }


    if (period === "90") {

        now.setDate(
            now.getDate() - 90
        );

        return now;

    }


    /*
     * All-time.
     */

    return null;

}


/* ==========================================================
   GET PERIOD EARNINGS
========================================================== */

function getPeriodEarnings(period) {

    const startDate =
        getPeriodStartDate(period);


    if (!startDate) {

        return [
            ...allPublisherEarnings
        ];

    }


    return allPublisherEarnings.filter(
        earning => {

            const date =
                getEarningDate(
                    earning
                );


            if (!date) {
                return false;
            }


            return date >= startDate;

        }
    );

}


/* ==========================================================
   GET CURRENT MONTH EARNINGS
========================================================== */

function getCurrentMonthEarnings() {

    const now =
        new Date();


    return allPublisherEarnings.filter(
        earning => {

            const date =
                getEarningDate(
                    earning
                );


            if (!date) {
                return false;
            }


            return (
                date.getFullYear() ===
                    now.getFullYear() &&
                date.getMonth() ===
                    now.getMonth()
            );

        }
    );

}


/* ==========================================================
   CALCULATE EARNINGS TOTAL
========================================================== */

function calculateEarningsTotal(earnings) {

    return earnings.reduce(
        (total, earning) => {

            return total +
                getEarningAmount(
                    earning
                );

        },
        0
    );

}


/* ==========================================================
   CALCULATE IMPRESSIONS
========================================================== */

function calculateImpressions(earnings) {

    return earnings.reduce(
        (total, earning) => {

            return total +
                getEarningImpressions(
                    earning
                );

        },
        0
    );

}


/* ==========================================================
   CALCULATE CLICKS
========================================================== */

function calculateClicks(earnings) {

    return earnings.reduce(
        (total, earning) => {

            return total +
                getEarningClicks(
                    earning
                );

        },
        0
    );

}


/* ==========================================================
   UPDATE SUMMARY CARDS
========================================================== */

function updateEarningsSummary() {

    const totalEarnings =
        calculateEarningsTotal(
            allPublisherEarnings
        );


    const pendingEarnings =
        calculateEarningsTotal(
            allPublisherEarnings.filter(
                earning =>
                    getEarningStatus(
                        earning
                    ) === "pending"
            )
        );


    const currentMonthEarnings =
        calculateEarningsTotal(
            getCurrentMonthEarnings()
        );


    /*
     * Available balance.
     *
     * Prefer an explicit availableBalance
     * value from the publisher profile.
     *
     * Otherwise calculate:
     * paid earnings - withdrawn earnings.
     */

    let availableBalance =
        Number(
            publisherProfile?.availableBalance
        );


    if (
        !Number.isFinite(
            availableBalance
        )
    ) {

        availableBalance =
            calculateEarningsTotal(
                allPublisherEarnings.filter(
                    earning =>
                        getEarningStatus(
                            earning
                        ) === "paid" ||
                        getEarningStatus(
                            earning
                        ) === "approved"
                )
            );

    }


    const totalElement =
        getEarningsElement(
            "totalEarnings"
        );

    const availableElement =
        getEarningsElement(
            "availableBalance"
        );

    const pendingElement =
        getEarningsElement(
            "pendingEarnings"
        );

    const monthlyElement =
        getEarningsElement(
            "monthlyEarnings"
        );


    if (totalElement) {

        totalElement.textContent =
            formatEarningsMoney(
                totalEarnings
            );

    }


    if (availableElement) {

        availableElement.textContent =
            formatEarningsMoney(
                Math.max(
                    0,
                    availableBalance
                )
            );

    }


    if (pendingElement) {

        pendingElement.textContent =
            formatEarningsMoney(
                pendingEarnings
            );

    }


    if (monthlyElement) {

        monthlyElement.textContent =
            formatEarningsMoney(
                currentMonthEarnings
            );

    }


    const totalDescription =
        getEarningsElement(
            "totalEarningsDescription"
        );

    const availableDescription =
        getEarningsElement(
            "availableBalanceDescription"
        );

    const pendingDescription =
        getEarningsElement(
            "pendingEarningsDescription"
        );

    const monthlyDescription =
        getEarningsElement(
            "monthlyEarningsDescription"
        );


    if (totalDescription) {

        totalDescription.textContent =
            `${allPublisherEarnings.length} earning records`;

    }


    if (availableDescription) {

        availableDescription.textContent =
            "Available for withdrawal";

    }


    if (pendingDescription) {

        pendingDescription.textContent =
            "Earnings still being processed";

    }


    if (monthlyDescription) {

        monthlyDescription.textContent =
            "Earnings this month";

    }

}

/* ==========================================================
   UPDATE PERFORMANCE
========================================================== */

function updateEarningsPerformance() {

    const periodEarnings =
        getPeriodEarnings(
            selectedEarningsPeriod
        );


    const impressions =
        calculateImpressions(
            periodEarnings
        );


    const clicks =
        calculateClicks(
            periodEarnings
        );


    const earnings =
        calculateEarningsTotal(
            periodEarnings
        );


    const ctr =
        impressions > 0
            ? (
                clicks /
                impressions
            ) * 100
            : 0;


    /*
     * eCPM = earnings / impressions * 1000
     */

    const ecpm =
        impressions > 0
            ? (
                earnings /
                impressions
            ) * 1000
            : 0;


    const impressionsElement =
        getEarningsElement(
            "earningsImpressions"
        );

    const clicksElement =
        getEarningsElement(
            "earningsClicks"
        );

    const ctrElement =
        getEarningsElement(
            "earningsCtr"
        );

    const ecpmElement =
        getEarningsElement(
            "earningsEcpm"
        );


    if (impressionsElement) {

        impressionsElement.textContent =
            formatEarningsNumber(
                impressions
            );

    }


    if (clicksElement) {

        clicksElement.textContent =
            formatEarningsNumber(
                clicks
            );

    }


    if (ctrElement) {

        ctrElement.textContent =
            formatEarningsPercentage(
                ctr
            );

    }


    if (ecpmElement) {

        ecpmElement.textContent =
            formatEarningsMoney(
                ecpm
            );

    }


    updateEarningsChart(
        periodEarnings
    );

}


/* ==========================================================
   UPDATE PERIOD LABEL
========================================================== */

function updateChartPeriodLabel() {

    const label =
        getEarningsElement(
            "chartPeriodLabel"
        );


    if (!label) {
        return;
    }


    if (
        selectedEarningsPeriod === "7"
    ) {

        label.textContent =
            "Last 7 days";

        return;

    }


    if (
        selectedEarningsPeriod === "30"
    ) {

        label.textContent =
            "Last 30 days";

        return;

    }


    if (
        selectedEarningsPeriod === "90"
    ) {

        label.textContent =
            "Last 90 days";

        return;

    }


    label.textContent =
        "All time";

}


/* ==========================================================
   CREATE CHART DATA
========================================================== */

function createEarningsChartData(
    earnings
) {

    const buckets = new Map();


    const now =
        new Date();


    let days = 30;


    if (
        selectedEarningsPeriod === "7"
    ) {

        days = 7;

    } else if (
        selectedEarningsPeriod === "90"
    ) {

        days = 90;

    } else if (
        selectedEarningsPeriod === "all"
    ) {

        /*
         * For all-time data, use months.
         */

        earnings.forEach(
            earning => {

                const date =
                    getEarningDate(
                        earning
                    );


                if (!date) {
                    return;
                }


                const key =
                    `${date.getFullYear()}-${String(
                        date.getMonth() + 1
                    ).padStart(2, "0")}`;


                buckets.set(
                    key,
                    (
                        buckets.get(key) ||
                        0
                    ) +
                    getEarningAmount(
                        earning
                    )
                );

            }
        );


        const sorted =
            [...buckets.entries()]
                .sort(
                    (a, b) =>
                        a[0].localeCompare(
                            b[0]
                        )
                );


        return {

            labels: sorted.map(
                item => {

                    const [
                        year,
                        month
                    ] = item[0]
                        .split("-");


                    return new Intl.DateTimeFormat(
                        "en-US",
                        {
                            month: "short",
                            year: "numeric"
                        }
                    ).format(
                        new Date(
                            Number(year),
                            Number(month) - 1,
                            1
                        )
                    );

                }
            ),

            values: sorted.map(
                item => item[1]
            )

        };

    }


    for (
        let index = days - 1;
        index >= 0;
        index--
    ) {

        const date =
            new Date(now);


        date.setHours(
            0,
            0,
            0,
            0
        );


        date.setDate(
            date.getDate() - index
        );


        const key =
            date.toISOString()
                .slice(0, 10);


        buckets.set(
            key,
            0
        );

    }


    earnings.forEach(
        earning => {

            const date =
                getEarningDate(
                    earning
                );


            if (!date) {
                return;
            }


            const key =
                date.toISOString()
                    .slice(0, 10);


            if (buckets.has(key)) {

                buckets.set(
                    key,
                    buckets.get(key) +
                    getEarningAmount(
                        earning
                    )
                );

            }

        }
    );


    const entries =
        [...buckets.entries()];


    return {

        labels: entries.map(
            item => {

                const date =
                    new Date(
                        `${item[0]}T00:00:00`
                    );


                return new Intl.DateTimeFormat(
                    "en-US",
                    {
                        month: "short",
                        day: "numeric"
                    }
                ).format(date);

            }
        ),

        values: entries.map(
            item => item[1]
        )

    };

}


/* ==========================================================
   DRAW EARNINGS CHART
========================================================== */

function updateEarningsChart(
    earnings
) {

    const canvas =
        getEarningsElement(
            "earningsChart"
        );


    if (!canvas) {
        return;
    }


    const container =
        canvas.parentElement;


    if (!container) {
        return;
    }


    const chartData =
        createEarningsChartData(
            earnings
        );


    const emptyState =
        container.querySelector(
            ".chart-empty-state"
        );


    const hasValues =
        chartData.values.some(
            value =>
                Number(value) > 0
        );


    if (!hasValues) {

        if (emptyState) {

            emptyState.style.display =
                "flex";

        }


        canvas.style.display =
            "none";


        return;

    }


    if (emptyState) {

        emptyState.style.display =
            "none";

    }


    canvas.style.display =
        "block";


    const context =
        canvas.getContext(
            "2d"
        );


    if (!context) {
        return;
    }


    const devicePixelRatio =
        window.devicePixelRatio || 1;


    const width =
        canvas.clientWidth || 600;


    const height =
        canvas.clientHeight || 280;


    canvas.width =
        width *
        devicePixelRatio;


    canvas.height =
        height *
        devicePixelRatio;


    context.setTransform(
        devicePixelRatio,
        0,
        0,
        devicePixelRatio,
        0,
        0
    );


    context.clearRect(
        0,
        0,
        width,
        height
    );


    const padding = {
        top: 24,
        right: 20,
        bottom: 40,
        left: 58
    };


    const chartWidth =
        width -
        padding.left -
        padding.right;


    const chartHeight =
        height -
        padding.top -
        padding.bottom;


    const maxValue =
        Math.max(
            ...chartData.values,
            1
        );


    const minValue = 0;


    /*
     * Grid lines
     */

    context.font =
        "12px Arial";


    context.textAlign =
        "right";


    context.textBaseline =
        "middle";


    for (
        let line = 0;
        line <= 4;
        line++
    ) {

        const ratio =
            line / 4;


        const y =
            padding.top +
            chartHeight -
            (
                ratio *
                chartHeight
            );


        context.beginPath();

        context.moveTo(
            padding.left,
            y
        );

        context.lineTo(
            width -
            padding.right,
            y
        );

        context.strokeStyle =
            "#e5e7eb";

        context.lineWidth = 1;

        context.stroke();


        const value =
            minValue +
            (
                maxValue *
                ratio
            );


        context.fillStyle =
            "#6b7280";


        context.fillText(
            formatChartAmount(
                value
            ),
            padding.left - 10,
            y
        );

    }


    /*
     * Chart points
     */

    const points =
        chartData.values.map(
            (value, index) => {

                const x =
                    chartData.values.length === 1
                        ? padding.left +
                          chartWidth / 2
                        : padding.left +
                          (
                              index /
                              (
                                  chartData.values.length -
                                  1
                              )
                          ) *
                          chartWidth;


                const y =
                    padding.top +
                    chartHeight -
                    (
                        (
                            value /
                            maxValue
                        ) *
                        chartHeight
                    );


                return {
                    x,
                    y,
                    value
                };

            }
        );


    /*
     * Filled chart area
     */

    if (points.length > 1) {

        context.beginPath();

        context.moveTo(
            points[0].x,
            padding.top +
            chartHeight
        );


        points.forEach(
            point => {

                context.lineTo(
                    point.x,
                    point.y
                );

            }
        );


        context.lineTo(
            points[points.length - 1].x,
            padding.top +
            chartHeight
        );


        context.closePath();


        context.fillStyle =
            "rgba(37, 99, 235, 0.10)";


        context.fill();

    }


    /*
     * Chart line
     */

    context.beginPath();


    points.forEach(
        (point, index) => {

            if (index === 0) {

                context.moveTo(
                    point.x,
                    point.y
                );

            } else {

                context.lineTo(
                    point.x,
                    point.y
                );

            }

        }
    );


    context.strokeStyle =
        "#2563eb";

    context.lineWidth = 3;

    context.lineJoin =
        "round";

    context.lineCap =
        "round";

    context.stroke();


    /*
     * Data points
     */

    points.forEach(
        point => {

            context.beginPath();

            context.arc(
                point.x,
                point.y,
                3.5,
                0,
                Math.PI * 2
            );


            context.fillStyle =
                "#2563eb";

            context.fill();

        }
    );


    /*
     * X-axis labels.
     *
     * Avoid displaying every label when
     * there are many days.
     */

    context.fillStyle =
        "#6b7280";

    context.textAlign =
        "center";

    context.textBaseline =
        "top";


    const labelStep =
        Math.max(
            1,
            Math.ceil(
                chartData.labels.length /
                7
            )
        );


    chartData.labels.forEach(
        (label, index) => {

            if (
                index % labelStep !== 0 &&
                index !==
                    chartData.labels.length - 1
            ) {
                return;
            }


            const point =
                points[index];


            if (!point) {
                return;
            }


            context.fillText(
                label,
                point.x,
                height -
                padding.bottom +
                12
            );

        }
    );


    earningsChartInstance =
        {
            canvas,
            context
        };

}


/* ==========================================================
   FORMAT CHART AMOUNT
========================================================== */

function formatChartAmount(
    value
) {

    const amount =
        Number(value) || 0;


    if (amount >= 1000) {

        return `$${(
            amount / 1000
        ).toFixed(1)}k`;

    }


    if (amount >= 1) {

        return `$${amount.toFixed(0)}`;

    }


    return "$0";

}
/* ==========================================================
   INITIALIZE PERIOD SELECTOR
========================================================== */

function initializeEarningsPeriodSelector() {

    const selector =
        getEarningsElement(
            "earningsPeriod"
        );


    if (!selector) {
        return;
    }


    selectedEarningsPeriod =
        selector.value ||
        "30";


    selector.addEventListener(
        "change",
        () => {

            selectedEarningsPeriod =
                selector.value ||
                "30";


            updateChartPeriodLabel();

            updateEarningsPerformance();

        }
    );


    updateChartPeriodLabel();

}


/* ==========================================================
   UPDATE BREAKDOWN
========================================================== */

function updateEarningsBreakdown() {

    const periodEarnings =
        getPeriodEarnings(
            selectedEarningsPeriod
        );


    let impressionEarnings = 0;

    let clickEarnings = 0;

    let otherEarnings = 0;


    periodEarnings.forEach(
        earning => {

            const amount =
                getEarningAmount(
                    earning
                );


            const type =
                getEarningType(
                    earning
                );


            if (type === "click") {

                clickEarnings +=
                    amount;

            } else if (
                type === "other"
            ) {

                otherEarnings +=
                    amount;

            } else {

                impressionEarnings +=
                    amount;

            }

        }
    );


    const breakdownTotal =
        impressionEarnings +
        clickEarnings +
        otherEarnings;


    const impressionElement =
        getEarningsElement(
            "impressionEarnings"
        );

    const clickElement =
        getEarningsElement(
            "clickEarnings"
        );

    const otherElement =
        getEarningsElement(
            "otherEarnings"
        );

    const totalElement =
        getEarningsElement(
            "breakdownTotal"
        );


    if (impressionElement) {

        impressionElement.textContent =
            formatEarningsMoney(
                impressionEarnings
            );

    }


    if (clickElement) {

        clickElement.textContent =
            formatEarningsMoney(
                clickEarnings
            );

    }


    if (otherElement) {

        otherElement.textContent =
            formatEarningsMoney(
                otherEarnings
            );

    }


    if (totalElement) {

        totalElement.textContent =
            formatEarningsMoney(
                breakdownTotal
            );

    }

}


/* ==========================================================
   CREATE EARNING TABLE ROW
========================================================== */

function createEarningsTableRow(
    earning
) {

    const row =
        document.createElement(
            "tr"
        );


    const date =
        getEarningDate(
            earning
        );


    const amount =
        getEarningAmount(
            earning
        );


    const type =
        getEarningType(
            earning
        );


    const status =
        getEarningStatus(
            earning
        );


    const websiteName =
        earning.websiteName ||
        earning.website ||
        "Website";


    const placementName =
        earning.placementName ||
        earning.placement ||
        "Ad placement";


    const description =
        earning.description ||
        (
            type === "click"
                ? "Ad click earnings"
                : "Ad impression earnings"
        );


    row.innerHTML = `
        <td>
            ${escapeEarningsHtml(
                formatEarningDate(date)
            )}
        </td>

        <td>
            <div class="earning-description">
                <strong>
                    ${escapeEarningsHtml(
                        websiteName
                    )}
                </strong>

                <span>
                    ${escapeEarningsHtml(
                        placementName ||
                        description
                    )}
                </span>
            </div>
        </td>

        <td>
            ${escapeEarningsHtml(
                formatEarningType(type)
            )}
        </td>

        <td>
            <span class="earning-status ${escapeEarningsHtml(
                status
            )}">
                ${escapeEarningsHtml(
                    formatEarningStatus(status)
                )}
            </span>
        </td>

        <td class="earning-amount">
            ${escapeEarningsHtml(
                formatEarningsMoney(
                    amount
                )
            )}
        </td>
    `;


    return row;

}


/* ==========================================================
   UPDATE EARNINGS TABLE
========================================================== */

function updateEarningsTable() {

    const tableContainer =
        getEarningsElement(
            "earningsTableContainer"
        );

    const tableBody =
        getEarningsElement(
            "earningsTableBody"
        );

    const loadingRow =
        getEarningsElement(
            "earningsLoadingRow"
        );

    const mobileList =
        getEarningsElement(
            "earningsMobileList"
        );

    const emptyState =
        getEarningsElement(
            "earningsEmptyState"
        );


    if (loadingRow) {

        loadingRow.style.display =
            "none";

    }


    const earnings =
        allPublisherEarnings
            .slice(0, 10);


    if (
        tableBody
    ) {

        tableBody.innerHTML = "";

    }


    if (
        mobileList
    ) {

        mobileList.innerHTML = "";

    }


    if (
        earnings.length === 0
    ) {

        if (emptyState) {

            emptyState.style.display =
                "flex";

        }


        if (tableContainer) {

            tableContainer.style.display =
                "none";

        }


        return;

    }


    if (emptyState) {

        emptyState.style.display =
            "none";

    }


    if (tableContainer) {

        tableContainer.style.display =
            "";

    }


    earnings.forEach(
        earning => {

            if (tableBody) {

                tableBody.appendChild(
                    createEarningsTableRow(
                        earning
                    )
                );

            }


            if (mobileList) {

                mobileList.appendChild(
                    createMobileEarningsItem(
                        earning
                    )
                );

            }

        }
    );

}


/* ==========================================================
   CREATE MOBILE EARNING ITEM
========================================================== */

function createMobileEarningsItem(
    earning
) {

    const item =
        document.createElement(
            "article"
        );


    const date =
        getEarningDate(
            earning
        );


    const amount =
        getEarningAmount(
            earning
        );


    const type =
        getEarningType(
            earning
        );


    const status =
        getEarningStatus(
            earning
        );


    const websiteName =
        earning.websiteName ||
        earning.website ||
        "Website";


    const placementName =
        earning.placementName ||
        earning.placement ||
        "Ad placement";


    item.className =
        "mobile-earning-item";


    item.innerHTML = `
        <div class="mobile-earning-top">

            <div>
                <strong>
                    ${escapeEarningsHtml(
                        websiteName
                    )}
                </strong>

                <span>
                    ${escapeEarningsHtml(
                        placementName
                    )}
                </span>
            </div>

            <strong class="mobile-earning-amount">
                ${escapeEarningsHtml(
                    formatEarningsMoney(
                        amount
                    )
                )}
            </strong>

        </div>

        <div class="mobile-earning-bottom">

            <span>
                ${escapeEarningsHtml(
                    formatEarningDate(date)
                )}
            </span>

            <span>
                ${escapeEarningsHtml(
                    formatEarningType(type)
                )}
            </span>

            <span class="earning-status ${escapeEarningsHtml(
                status
            )}">
                ${escapeEarningsHtml(
                    formatEarningStatus(status)
                )}
            </span>

        </div>
    `;


    return item;

}


/* ==========================================================
   FORMAT EARNING TYPE
========================================================== */

function formatEarningType(type) {

    if (type === "click") {

        return "Click";

    }


    if (type === "other") {

        return "Other";

    }


    return "Impression";

}


/* ==========================================================
   FORMAT EARNING STATUS
========================================================== */

function formatEarningStatus(status) {

    if (!status) {

        return "Paid";

    }


    return status
        .charAt(0)
        .toUpperCase() +
        status.slice(1);

}


/* ==========================================================
   ESCAPE HTML
========================================================== */

function escapeEarningsHtml(value) {

    return String(value ?? "")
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
   UPDATE ALL EARNINGS UI
========================================================== */

function updateAllEarningsUI() {

    updateEarningsSummary();

    updateEarningsPerformance();

    updateEarningsBreakdown();

    updateEarningsTable();

}


/* ==========================================================
   EMPTY STATE BUTTON
========================================================== */

function initializeEarningsEmptyState() {

    const emptyStateButton =
        getEarningsElement(
            "emptyStateButton"
        );


    if (!emptyStateButton) {
        return;
    }


    emptyStateButton.addEventListener(
        "click",
        () => {

            window.location.href =
                "publisher-add-website.html";

        }
    );

}


/* ==========================================================
   WINDOW RESIZE
========================================================== */

function initializeEarningsResize() {

    let resizeTimer = null;


    window.addEventListener(
        "resize",
        () => {

            clearTimeout(
                resizeTimer
            );


            resizeTimer =
                setTimeout(
                    () => {

                        const periodEarnings =
                            getPeriodEarnings(
                                selectedEarningsPeriod
                            );


                        updateEarningsChart(
                            periodEarnings
                        );

                    },
                    150
                );

        }
    );

}


/* ==========================================================
   LOGOUT
========================================================== */

function initializeEarningsLogout() {

    const logoutButton =
        getEarningsElement(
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
   INITIALIZE PUBLISHER EARNINGS
========================================================== */

async function initializePublisherEarnings() {

    try {

        /*
         * Use the existing role-auth system.
         * No authentication logic is duplicated here.
         */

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


        if (!publisherUser) {

            console.error(
                "Publisher user could not be determined."
            );

            return;

        }


        initializeEarningsSidebar();

        setPublisherProfileInformation();

        initializeEarningsNotifications();

        initializeEarningsPeriodSelector();

        initializeEarningsEmptyState();

        initializeEarningsResize();

        initializeEarningsLogout();


        await loadPublisherEarnings();


        updateAllEarningsUI();


    } catch (error) {

        console.error(
            "Failed to initialize publisher earnings:",
            error
        );

    }

}


/* ==========================================================
   EXPORT
========================================================== */

export {
    initializePublisherEarnings
};

