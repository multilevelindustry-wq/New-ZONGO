/* ==========================================================
   PUBLISHER TRANSACTIONS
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
    query,
    orderBy,
    getDocs
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


/* ==========================================================
   DOM ELEMENTS
========================================================== */

const dashboardApp =
    document.getElementById(
        "dashboardApp"
    );

const sidebarProfileAvatar =
    document.getElementById(
        "sidebarProfileAvatar"
    );

const sidebarProfileName =
    document.getElementById(
        "sidebarProfileName"
    );

const headerProfileAvatar =
    document.getElementById(
        "headerProfileAvatar"
    );

const headerProfileName =
    document.getElementById(
        "headerProfileName"
    );

const notificationButton =
    document.getElementById(
        "notificationButton"
    );

const notificationCount =
    document.getElementById(
        "notificationCount"
    );

const totalTransactions =
    document.getElementById(
        "totalTransactions"
    );

const totalTransactionsDescription =
    document.getElementById(
        "totalTransactionsDescription"
    );

const totalCredits =
    document.getElementById(
        "totalCredits"
    );

const totalCreditsDescription =
    document.getElementById(
        "totalCreditsDescription"
    );

const totalDebits =
    document.getElementById(
        "totalDebits"
    );

const totalDebitsDescription =
    document.getElementById(
        "totalDebitsDescription"
    );

const netTransactionBalance =
    document.getElementById(
        "netTransactionBalance"
    );

const netTransactionBalanceDescription =
    document.getElementById(
        "netTransactionBalanceDescription"
    );

const transactionType =
    document.getElementById(
        "transactionType"
    );

const transactionStatus =
    document.getElementById(
        "transactionStatus"
    );

const transactionPeriod =
    document.getElementById(
        "transactionPeriod"
    );

const clearTransactionFilters =
    document.getElementById(
        "clearTransactionFilters"
    );

const transactionsMessage =
    document.getElementById(
        "transactionsMessage"
    );

const transactionsTableBody =
    document.getElementById(
        "transactionsTableBody"
    );

const transactionsLoadingRow =
    document.getElementById(
        "transactionsLoadingRow"
    );

const transactionsMobileList =
    document.getElementById(
        "transactionsMobileList"
    );

const transactionsEmptyState =
    document.getElementById(
        "transactionsEmptyState"
    );

const transactionsPagination =
    document.getElementById(
        "transactionsPagination"
    );

const previousTransactionsButton =
    document.getElementById(
        "previousTransactionsButton"
    );

const nextTransactionsButton =
    document.getElementById(
        "nextTransactionsButton"
    );

const transactionsPaginationLabel =
    document.getElementById(
        "transactionsPaginationLabel"
    );

const logoutButton =
    document.getElementById(
        "logoutButton"
    );


/* ==========================================================
   STATE
========================================================== */

let publisherUser = null;

let publisherProfile = null;

let allTransactions = [];

let filteredTransactions = [];

let currentPage = 1;

const transactionsPerPage = 10;


/* ==========================================================
   FORMAT MONEY
========================================================== */

function formatMoney(amount) {

    const numericAmount =
        Number(amount) || 0;

    return new Intl.NumberFormat(
        "en-US",
        {
            style: "currency",
            currency: "USD",
            minimumFractionDigits: 2
        }
    ).format(numericAmount);

}


/* ==========================================================
   FORMAT DATE
========================================================== */

function formatTransactionDate(
    value
) {

    if (!value) {

        return "—";

    }

    let date = null;


    if (
        typeof value?.toDate ===
        "function"
    ) {

        date = value.toDate();

    } else if (
        value instanceof Date
    ) {

        date = value;

    } else if (
        typeof value === "string" ||
        typeof value === "number"
    ) {

        date = new Date(value);

    }


    if (
        !date ||
        Number.isNaN(
            date.getTime()
        )
    ) {

        return "—";

    }


    return new Intl.DateTimeFormat(
        "en-US",
        {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit"
        }
    ).format(date);

}


/* ==========================================================
   GET TRANSACTION DATE
========================================================== */

function getTransactionDate(
    transaction
) {

    return (
        transaction.createdAt ||
        transaction.date ||
        transaction.timestamp ||
        transaction.updatedAt ||
        null
    );

}


/* ==========================================================
   GET TRANSACTION TYPE
========================================================== */

function getTransactionType(
    transaction
) {

    return String(
        transaction.type ||
        transaction.transactionType ||
        "other"
    )
        .trim()
        .toLowerCase();

}


/* ==========================================================
   GET TRANSACTION STATUS
========================================================== */

function getTransactionStatus(
    transaction
) {

    return String(
        transaction.status ||
        "completed"
    )
        .trim()
        .toLowerCase();

}


/* ==========================================================
   GET TRANSACTION AMOUNT
========================================================== */

function getTransactionAmount(
    transaction
) {

    return Number(
        transaction.amount ??
        transaction.value ??
        transaction.total ??
        0
    ) || 0;

}


/* ==========================================================
   GET TRANSACTION DIRECTION
========================================================== */

function getTransactionDirection(
    transaction
) {

    const direction =
        String(
            transaction.direction ||
            transaction.transactionDirection ||
            ""
        )
            .trim()
            .toLowerCase();


    if (
        direction === "credit" ||
        direction === "credited" ||
        direction === "income"
    ) {

        return "credit";

    }


    if (
        direction === "debit" ||
        direction === "debited" ||
        direction === "expense"
    ) {

        return "debit";

    }


    const type =
        getTransactionType(
            transaction
        );


    if (
        type === "earning" ||
        type === "earnings" ||
        type === "refund" ||
        type === "adjustment"
    ) {

        return "credit";

    }


    if (
        type === "withdrawal" ||
        type === "withdrawals" ||
        type === "fee"
    ) {

        return "debit";

    }


    return "credit";

}


/* ==========================================================
   GET TRANSACTION TITLE
========================================================== */

function getTransactionTitle(
    transaction
) {

    return (
        transaction.title ||
        transaction.description ||
        transaction.name ||
        getTransactionType(
            transaction
        )
    );

}


/* ==========================================================
   FORMAT TRANSACTION TYPE
========================================================== */

function formatTransactionType(
    type
) {

    const labels = {

        earning: "Earning",

        earnings: "Earnings",

        withdrawal: "Withdrawal",

        withdrawals: "Withdrawals",

        adjustment: "Adjustment",

        refund: "Refund",

        fee: "Fee",

        other: "Other"

    };


    return (
        labels[type] ||
        type
            .replace(
                /[-_]+/g,
                " "
            )
            .replace(
                /\b\w/g,
                character =>
                    character.toUpperCase()
            )
    );

}


/* ==========================================================
   FORMAT TRANSACTION STATUS
========================================================== */

function formatTransactionStatus(
    status
) {

    return status
        .replace(
            /[-_]+/g,
            " "
        )
        .replace(
            /\b\w/g,
            character =>
                character.toUpperCase()
        );

}


/* ==========================================================
   GET TRANSACTION TIMESTAMP
========================================================== */

function getTransactionTimestamp(
    transaction
) {

    const value =
        getTransactionDate(
            transaction
        );


    if (
        typeof value?.toDate ===
        "function"
    ) {

        return value.toDate().getTime();

    }


    if (
        value instanceof Date
    ) {

        return value.getTime();

    }


    const date =
        new Date(value);


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return 0;

    }


    return date.getTime();

}


/* ==========================================================
   LOAD PUBLISHER TRANSACTIONS
========================================================== */

async function loadPublisherTransactions() {

    if (
        !publisherUser?.uid
    ) {

        return;

    }


    showTransactionsLoading();


    try {

        const transactionsReference =
            collection(
                db,
                "publishers",
                publisherUser.uid,
                "transactions"
            );


        const transactionsQuery =
            query(
                transactionsReference,
                orderBy(
                    "createdAt",
                    "desc"
                )
            );


        const snapshot =
            await getDocs(
                transactionsQuery
            );


        allTransactions =
            snapshot.docs.map(
                documentSnapshot => ({

                    id:
                        documentSnapshot.id,

                    ...documentSnapshot.data()

                })
            );


        allTransactions.sort(
            (
                firstTransaction,
                secondTransaction
            ) => {

                return (
                    getTransactionTimestamp(
                        secondTransaction
                    ) -
                    getTransactionTimestamp(
                        firstTransaction
                    )
                );

            }
        );


        updateTransactionSummary();

        applyTransactionFilters();


    } catch (error) {

        console.error(
            "Failed to load publisher transactions:",
            error
        );


        showTransactionsMessage(
            "Unable to load your transaction history. Please try again.",
            "error"
        );


        hideTransactionsLoading();

    }

}


/* ==========================================================
   SHOW LOADING
========================================================== */

function showTransactionsLoading() {

    if (
        transactionsLoadingRow
    ) {

        transactionsLoadingRow.hidden =
            false;

    }


    if (
        transactionsEmptyState
    ) {

        transactionsEmptyState.hidden =
            true;

    }


    if (
        transactionsMobileList
    ) {

        transactionsMobileList.innerHTML =
            "";

    }

}


/* ==========================================================
   HIDE LOADING
========================================================== */

function hideTransactionsLoading() {

    if (
        transactionsLoadingRow
    ) {

        transactionsLoadingRow.hidden =
            true;

    }

}


/* ==========================================================
   UPDATE TRANSACTION SUMMARY
========================================================== */

function updateTransactionSummary() {

    let credits = 0;

    let debits = 0;


    allTransactions.forEach(
        transaction => {

            const amount =
                Math.abs(
                    getTransactionAmount(
                        transaction
                    )
                );


            if (
                getTransactionDirection(
                    transaction
                ) === "debit"
            ) {

                debits += amount;

            } else {

                credits += amount;

            }

        }
    );


    const net =
        credits - debits;


    if (
        totalTransactions
    ) {

        totalTransactions.textContent =
            allTransactions.length
                .toLocaleString(
                    "en-US"
                );

    }


    if (
        totalTransactionsDescription
    ) {

        totalTransactionsDescription.textContent =
            `${allTransactions.length.toLocaleString("en-US")} recorded transaction${allTransactions.length === 1 ? "" : "s"}`;

    }


    if (
        totalCredits
    ) {

        totalCredits.textContent =
            formatMoney(
                credits
            );

    }


    if (
        totalCreditsDescription
    ) {

        totalCreditsDescription.textContent =
            "All recorded credits";

    }


    if (
        totalDebits
    ) {

        totalDebits.textContent =
            formatMoney(
                debits
            );

    }


    if (
        totalDebitsDescription
    ) {

        totalDebitsDescription.textContent =
            "All recorded debits";

    }


    if (
        netTransactionBalance
    ) {

        netTransactionBalance.textContent =
            formatMoney(
                net
            );

    }


    if (
        netTransactionBalanceDescription
    ) {

        netTransactionBalanceDescription.textContent =
            "Credits minus debits";

    }

}


/* ==========================================================
   APPLY TRANSACTION FILTERS
========================================================== */

function applyTransactionFilters() {

    const selectedType =
        transactionType?.value ||
        "all";

    const selectedStatus =
        transactionStatus?.value ||
        "all";

    const selectedPeriod =
        transactionPeriod?.value ||
        "all";


    let results =
        [...allTransactions];


    /* ======================================================
       TYPE FILTER
    ====================================================== */

    if (
        selectedType !== "all"
    ) {

        results =
            results.filter(
                transaction =>
                    getTransactionType(
                        transaction
                    ) === selectedType
            );

    }


    /* ======================================================
       STATUS FILTER
    ====================================================== */

    if (
        selectedStatus !== "all"
    ) {

        results =
            results.filter(
                transaction =>
                    getTransactionStatus(
                        transaction
                    ) === selectedStatus
            );

    }


    /* ======================================================
       PERIOD FILTER
    ====================================================== */

    if (
        selectedPeriod !== "all"
    ) {

        const days =
            Number(
                selectedPeriod
            );


        const minimumDate =
            Date.now() -
            (
                days *
                24 *
                60 *
                60 *
                1000
            );


        results =
            results.filter(
                transaction =>
                    getTransactionTimestamp(
                        transaction
                    ) >= minimumDate
            );

    }


    filteredTransactions =
        results;


    currentPage = 1;


    renderTransactions();

}


/* ==========================================================
   RENDER TRANSACTIONS
========================================================== */

function renderTransactions() {

    hideTransactionsLoading();


    if (
        transactionsTableBody
    ) {

        transactionsTableBody.innerHTML =
            "";

    }


    if (
        transactionsMobileList
    ) {

        transactionsMobileList.innerHTML =
            "";

    }


    if (
        filteredTransactions.length === 0
    ) {

        showTransactionsEmptyState();

        updatePagination();

        return;

    }


    hideTransactionsEmptyState();


    const startIndex =
        (
            currentPage - 1
        ) *
        transactionsPerPage;


    const endIndex =
        startIndex +
        transactionsPerPage;


    const pageTransactions =
        filteredTransactions.slice(
            startIndex,
            endIndex
        );


    pageTransactions.forEach(
        transaction => {

            renderDesktopTransaction(
                transaction
            );

            renderMobileTransaction(
                transaction
            );

        }
    );


    updatePagination();

}


/* ==========================================================
   RENDER DESKTOP TRANSACTION
========================================================== */

function renderDesktopTransaction(
    transaction
) {

    if (
        !transactionsTableBody
    ) {

        return;

    }


    const row =
        document.createElement(
            "tr"
        );


    const type =
        getTransactionType(
            transaction
        );

    const status =
        getTransactionStatus(
            transaction
        );

    const direction =
        getTransactionDirection(
            transaction
        );

    const amount =
        Math.abs(
            getTransactionAmount(
                transaction
            )
        );


    const amountPrefix =
        direction === "debit"
            ? "−"
            : "+";


    const amountClass =
        direction === "debit"
            ? "transaction-debit"
            : "transaction-credit";


    const balance =
        transaction.balance ??
        transaction.runningBalance;


    row.innerHTML = `

        <td>

            <div class="transaction-title-cell">

                <strong>
                    ${escapeHtml(
                        getTransactionTitle(
                            transaction
                        )
                    )}
                </strong>

                ${
                    transaction.reference
                        ? `
                            <span>
                                ${escapeHtml(
                                    String(
                                        transaction.reference
                                    )
                                )}
                            </span>
                        `
                        : ""
                }

            </div>

        </td>

        <td>

            <span class="transaction-type">
                ${escapeHtml(
                    formatTransactionType(
                        type
                    )
                )}
            </span>

        </td>

        <td>
            ${escapeHtml(
                formatTransactionDate(
                    getTransactionDate(
                        transaction
                    )
                )
            )}
        </td>

        <td>

            <span
                class="
                    transaction-status
                    status-${escapeHtml(
                        status
                    )}
                "
            >
                ${escapeHtml(
                    formatTransactionStatus(
                        status
                    )
                )}
            </span>

        </td>

        <td>

            <strong
                class="${amountClass}"
            >
                ${amountPrefix}${formatMoney(
                    amount
                )}
            </strong>

        </td>

        <td>

            ${
                balance !== undefined &&
                balance !== null
                    ? formatMoney(
                        Number(
                            balance
                        ) || 0
                    )
                    : "—"
            }

        </td>

    `;


    transactionsTableBody.appendChild(
        row
    );

}


/* ==========================================================
   RENDER MOBILE TRANSACTION
========================================================== */

function renderMobileTransaction(
    transaction
) {

    if (
        !transactionsMobileList
    ) {

        return;

    }


    const type =
        getTransactionType(
            transaction
        );

    const status =
        getTransactionStatus(
            transaction
        );

    const direction =
        getTransactionDirection(
            transaction
        );

    const amount =
        Math.abs(
            getTransactionAmount(
                transaction
            )
        );


    const amountPrefix =
        direction === "debit"
            ? "−"
            : "+";


    const amountClass =
        direction === "debit"
            ? "transaction-debit"
            : "transaction-credit";


    const balance =
        transaction.balance ??
        transaction.runningBalance;


    const card =
        document.createElement(
            "article"
        );


    card.className =
        "mobile-transaction-card";


    card.innerHTML = `

        <div class="mobile-transaction-top">

            <div>

                <strong>
                    ${escapeHtml(
                        getTransactionTitle(
                            transaction
                        )
                    )}
                </strong>

                ${
                    transaction.reference
                        ? `
                            <span>
                                ${escapeHtml(
                                    String(
                                        transaction.reference
                                    )
                                )}
                            </span>
                        `
                        : ""
                }

            </div>

            <strong
                class="${amountClass}"
            >
                ${amountPrefix}${formatMoney(
                    amount
                )}
            </strong>

        </div>


        <div class="mobile-transaction-details">

            <div>

                <span>
                    Type
                </span>

                <strong>
                    ${escapeHtml(
                        formatTransactionType(
                            type
                        )
                    )}
                </strong>

            </div>


            <div>

                <span>
                    Status
                </span>

                <strong
                    class="
                        transaction-status
                        status-${escapeHtml(
                            status
                        )}
                    "
                >
                    ${escapeHtml(
                        formatTransactionStatus(
                            status
                        )
                    )}
                </strong>

            </div>


            <div>

                <span>
                    Date
                </span>

                <strong>
                    ${escapeHtml(
                        formatTransactionDate(
                            getTransactionDate(
                                transaction
                            )
                        )
                    )}
                </strong>

            </div>


            <div>

                <span>
                    Balance
                </span>

                <strong>
                    ${
                        balance !== undefined &&
                        balance !== null
                            ? formatMoney(
                                Number(
                                    balance
                                ) || 0
                            )
                            : "—"
                    }
                </strong>

            </div>

        </div>

    `;


    transactionsMobileList.appendChild(
        card
    );

}


/* ==========================================================
   UPDATE PAGINATION
========================================================== */

function updatePagination() {

    if (
        !transactionsPagination
    ) {

        return;

    }


    const totalPages =
        Math.ceil(
            filteredTransactions.length /
            transactionsPerPage
        );


    if (
        totalPages <= 1
    ) {

        transactionsPagination.hidden =
            true;

        return;

    }


    transactionsPagination.hidden =
        false;


    if (
        transactionsPaginationLabel
    ) {

        transactionsPaginationLabel.textContent =
            `Page ${currentPage} of ${totalPages}`;

    }


    if (
        previousTransactionsButton
    ) {

        previousTransactionsButton.disabled =
            currentPage <= 1;

    }


    if (
        nextTransactionsButton
    ) {

        nextTransactionsButton.disabled =
            currentPage >= totalPages;

    }

}


/* ==========================================================
   NEXT PAGE
========================================================== */

function goToNextTransactionsPage() {

    const totalPages =
        Math.ceil(
            filteredTransactions.length /
            transactionsPerPage
        );


    if (
        currentPage >= totalPages
    ) {

        return;

    }


    currentPage += 1;

    renderTransactions();

}


/* ==========================================================
   PREVIOUS PAGE
========================================================== */

function goToPreviousTransactionsPage() {

    if (
        currentPage <= 1
    ) {

        return;

    }


    currentPage -= 1;

    renderTransactions();

}


/* ==========================================================
   SHOW EMPTY STATE
========================================================== */

function showTransactionsEmptyState() {

    if (
        transactionsEmptyState
    ) {

        transactionsEmptyState.hidden =
            false;

    }


    if (
        transactionsTableBody
    ) {

        transactionsTableBody.innerHTML =
            "";

    }


    if (
        transactionsMobileList
    ) {

        transactionsMobileList.innerHTML =
            "";

    }


    if (
        transactionsPagination
    ) {

        transactionsPagination.hidden =
            true;

    }

}


/* ==========================================================
   HIDE EMPTY STATE
========================================================== */

function hideTransactionsEmptyState() {

    if (
        transactionsEmptyState
    ) {

        transactionsEmptyState.hidden =
            true;

    }

}


/* ==========================================================
   SHOW MESSAGE
========================================================== */

function showTransactionsMessage(
    message,
    type = "info"
) {

    if (
        !transactionsMessage
    ) {

        return;

    }


    transactionsMessage.textContent =
        message;


    transactionsMessage.dataset.type =
        type;

}


/* ==========================================================
   CLEAR MESSAGE
========================================================== */

function clearTransactionsMessage() {

    if (
        !transactionsMessage
    ) {

        return;

    }


    transactionsMessage.textContent =
        "";

    delete transactionsMessage.dataset.type;

}


/* ==========================================================
   INITIALIZE FILTERS
========================================================== */

function initializeTransactionFilters() {

    if (
        transactionType
    ) {

        transactionType.addEventListener(
            "change",
            function () {

                clearTransactionsMessage();

                applyTransactionFilters();

            }
        );

    }


    if (
        transactionStatus
    ) {

        transactionStatus.addEventListener(
            "change",
            function () {

                clearTransactionsMessage();

                applyTransactionFilters();

            }
        );

    }


    if (
        transactionPeriod
    ) {

        transactionPeriod.addEventListener(
            "change",
            function () {

                clearTransactionsMessage();

                applyTransactionFilters();

            }
        );

    }


    if (
        clearTransactionFilters
    ) {

        clearTransactionFilters.addEventListener(
            "click",
            function () {

                if (
                    transactionType
                ) {

                    transactionType.value =
                        "all";

                }


                if (
                    transactionStatus
                ) {

                    transactionStatus.value =
                        "all";

                }


                if (
                    transactionPeriod
                ) {

                    transactionPeriod.value =
                        "all";

                }


                clearTransactionsMessage();

                applyTransactionFilters();

            }
        );

    }

}


/* ==========================================================
   INITIALIZE PAGINATION
========================================================== */

function initializeTransactionPagination() {

    if (
        previousTransactionsButton
    ) {

        previousTransactionsButton.addEventListener(
            "click",
            goToPreviousTransactionsPage
        );

    }


    if (
        nextTransactionsButton
    ) {

        nextTransactionsButton.addEventListener(
            "click",
            goToNextTransactionsPage
        );

    }

}


/* ==========================================================
   INITIALIZE PROFILE UI
========================================================== */

function initializeProfileUI() {

    const displayName =
        publisherProfile?.displayName ||
        publisherUser?.displayName ||
        "Publisher";


    const photoURL =
        publisherProfile?.photoURL ||
        publisherUser?.photoURL ||
        "./images/default-avatar.png";


    if (
        sidebarProfileName
    ) {

        sidebarProfileName.textContent =
            displayName;

    }


    if (
        headerProfileName
    ) {

        headerProfileName.textContent =
            displayName;

    }


    if (
        sidebarProfileAvatar
    ) {

        sidebarProfileAvatar.src =
            photoURL;

    }


    if (
        headerProfileAvatar
    ) {

        headerProfileAvatar.src =
            photoURL;

    }

}


/* ==========================================================
   INITIALIZE NOTIFICATIONS
========================================================== */

function initializeNotifications() {

    if (
        notificationButton
    ) {

        notificationButton.addEventListener(
            "click",
            function () {

                window.location.href =
                    "publisher-notifications.html";

            }
        );

    }


    if (
        notificationCount
    ) {

        notificationCount.classList.add(
            "hidden"
        );

    }

}


/* ==========================================================
   INITIALIZE LOGOUT
========================================================== */

function initializeLogout() {

    if (
        !logoutButton
    ) {

        return;

    }


    logoutButton.addEventListener(
        "click",
        async function () {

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
   ESCAPE HTML
========================================================== */

function escapeHtml(value) {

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
   INITIALIZE PUBLISHER TRANSACTIONS
========================================================== */

export async function initializePublisherTransactions() {

    if (
        dashboardApp
    ) {

        dashboardApp.classList.add(
            "is-loading"
        );

    }


    try {

        const authResult =
            await requireZongoRole(
                "publisher"
            );


        publisherUser =
            authResult?.user ||
            authResult;


        publisherProfile =
            authResult?.profile ||
            null;


        if (
            !publisherUser?.uid
        ) {

            throw new Error(
                "Publisher account could not be identified."
            );

        }


        initializeProfileUI();

        initializeNotifications();

        initializeTransactionFilters();

        initializeTransactionPagination();

        initializeLogout();

        await loadPublisherTransactions();


    } catch (error) {

        console.error(
            "Failed to initialize publisher transactions:",
            error
        );


        showTransactionsMessage(
            "Unable to load your transactions. Please refresh and try again.",
            "error"
        );

    } finally {

        if (
            dashboardApp
        ) {

            dashboardApp.classList.remove(
                "is-loading"
            );

        }

    }

}


/* ==========================================================
   START
========================================================== */

initializePublisherTransactions();




/* ==========================================================
   PUBLISHER NAVIGATION
========================================================== */


/* ==========================================================
   DOM ELEMENTS
========================================================== */

const publisherSidebar =
    document.getElementById(
        "dashboardSidebar"
    );

const publisherSidebarOverlay =
    document.getElementById(
        "sidebarOverlay"
    );

const publisherSidebarCloseButton =
    document.getElementById(
        "sidebarCloseButton"
    );

const publisherMobileMenuButton =
    document.getElementById(
        "mobileMenuButton"
    );

const publisherNavigationItems =
    document.querySelectorAll(
        ".navigation-item"
    );


/* ==========================================================
   OPEN SIDEBAR
========================================================== */

function openPublisherSidebar() {

    if (!publisherSidebar) {
        return;
    }

    publisherSidebar.classList.add(
        "is-open"
    );


    if (publisherSidebarOverlay) {

        publisherSidebarOverlay.classList.add(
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

    if (!publisherSidebar) {
        return;
    }

    publisherSidebar.classList.remove(
        "is-open"
    );


    if (publisherSidebarOverlay) {

        publisherSidebarOverlay.classList.remove(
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

    if (!publisherSidebar) {
        return;
    }


    if (
        publisherSidebar.classList.contains(
            "is-open"
        )
    ) {

        closePublisherSidebar();

    } else {

        openPublisherSidebar();

    }

}


/* ==========================================================
   SET ACTIVE NAVIGATION
========================================================== */

function setPublisherActiveNavigation() {

    const currentPage =
        window.location.pathname
            .split("/")
            .pop()
            .toLowerCase();


    publisherNavigationItems.forEach(
        function (navigationItem) {

            const href =
                navigationItem.getAttribute(
                    "href"
                );


            if (!href) {
                return;
            }


            const navigationPage =
                href
                    .split("/")
                    .pop()
                    .split("?")[0]
                    .toLowerCase();


            navigationItem.classList.toggle(
                "active",
                navigationPage === currentPage
            );

        }
    );

}


/* ==========================================================
   NAVIGATION ITEM CLICK
========================================================== */

function initializePublisherNavigationItems() {

    publisherNavigationItems.forEach(
        function (navigationItem) {

            navigationItem.addEventListener(
                "click",
                function () {

                    closePublisherSidebar();

                }
            );

        }
    );

}


/* ==========================================================
   MOBILE MENU
========================================================== */

function initializePublisherMobileMenu() {

    if (
        publisherMobileMenuButton
    ) {

        publisherMobileMenuButton.addEventListener(
            "click",
            togglePublisherSidebar
        );

    }


    if (
        publisherSidebarCloseButton
    ) {

        publisherSidebarCloseButton.addEventListener(
            "click",
            closePublisherSidebar
        );

    }


    if (
        publisherSidebarOverlay
    ) {

        publisherSidebarOverlay.addEventListener(
            "click",
            closePublisherSidebar
        );

    }

}


/* ==========================================================
   ESC KEY
========================================================== */

function initializePublisherSidebarKeyboard() {

    document.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key === "Escape"
            ) {

                closePublisherSidebar();

            }

        }
    );

}


/* ==========================================================
   INITIALIZE PUBLISHER NAVIGATION
========================================================== */

export function initializePublisherNavigation() {

    initializePublisherMobileMenu();

    initializePublisherNavigationItems();

    initializePublisherSidebarKeyboard();

    setPublisherActiveNavigation();

}


/* ==========================================================
   INITIALIZE
========================================================== */

initializePublisherNavigation();

