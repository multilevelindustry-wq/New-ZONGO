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
    getDocs,
    addDoc,
    serverTimestamp,
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


/* ==========================================================
   CONFIGURATION
========================================================== */

const MINIMUM_WITHDRAWAL = 10;

const WITHDRAWAL_COLLECTION = "withdrawals";


/* ==========================================================
   STATE
========================================================== */

let publisherUser = null;

let publisherProfile = null;

let availableBalance = 0;

let pendingWithdrawals = 0;

let totalWithdrawn = 0;

let withdrawalSubmitting = false;


/* ==========================================================
   DOM ELEMENTS
========================================================== */

const dashboardApp =
    document.getElementById("dashboardApp");

const sidebarOverlay =
    document.getElementById("sidebarOverlay");

const dashboardSidebar =
    document.getElementById("dashboardSidebar");

const sidebarCloseButton =
    document.getElementById("sidebarCloseButton");

const mobileMenuButton =
    document.getElementById("mobileMenuButton");

const sidebarProfileAvatar =
    document.getElementById("sidebarProfileAvatar");

const sidebarProfileName =
    document.getElementById("sidebarProfileName");

const headerProfileAvatar =
    document.getElementById("headerProfileAvatar");

const headerProfileName =
    document.getElementById("headerProfileName");

const notificationButton =
    document.getElementById("notificationButton");

const notificationCount =
    document.getElementById("notificationCount");

const logoutButton =
    document.getElementById("logoutButton");

const availableBalanceElement =
    document.getElementById("availableBalance");

const pendingWithdrawalsElement =
    document.getElementById("pendingWithdrawals");

const totalWithdrawnElement =
    document.getElementById("totalWithdrawn");

const minimumWithdrawalElement =
    document.getElementById("minimumWithdrawal");

const withdrawalForm =
    document.getElementById("withdrawalForm");

const withdrawalFormMessage =
    document.getElementById("withdrawalFormMessage");

const withdrawalAmount =
    document.getElementById("withdrawalAmount");

const withdrawalMethod =
    document.getElementById("withdrawalMethod");

const bankDetailsSection =
    document.getElementById("bankDetailsSection");

const bankName =
    document.getElementById("bankName");

const accountName =
    document.getElementById("accountName");

const accountNumber =
    document.getElementById("accountNumber");

const saveWithdrawalDetails =
    document.getElementById("saveWithdrawalDetails");

const withdrawalAgreement =
    document.getElementById("withdrawalAgreement");

const submitWithdrawalButton =
    document.getElementById("submitWithdrawalButton");

const submitWithdrawalButtonText =
    document.getElementById("submitWithdrawalButtonText");

const submitWithdrawalButtonLoader =
    document.getElementById("submitWithdrawalButtonLoader");

const withdrawMaximumButton =
    document.getElementById("withdrawMaximumButton");

const withdrawalAmountError =
    document.getElementById("withdrawalAmountError");

const withdrawalMethodError =
    document.getElementById("withdrawalMethodError");

const bankNameError =
    document.getElementById("bankNameError");

const accountNameError =
    document.getElementById("accountNameError");

const accountNumberError =
    document.getElementById("accountNumberError");

const withdrawalAgreementError =
    document.getElementById("withdrawalAgreementError");

const withdrawalTableBody =
    document.getElementById("withdrawalTableBody");

const withdrawalMobileList =
    document.getElementById("withdrawalMobileList");

const withdrawalEmptyState =
    document.getElementById("withdrawalEmptyState");

const withdrawalTableContainer =
    document.getElementById("withdrawalTableContainer");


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

function formatDate(timestamp) {

    if (!timestamp) {
        return "—";
    }

    let date;

    if (
        timestamp &&
        typeof timestamp.toDate === "function"
    ) {
        date = timestamp.toDate();
    } else if (
        timestamp instanceof Date
    ) {
        date = timestamp;
    } else {
        date = new Date(timestamp);
    }

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return new Intl.DateTimeFormat(
        "en-NG",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    ).format(date);
}


/* ==========================================================
   FORMAT ACCOUNT NUMBER
========================================================== */

function formatAccountNumber(accountNumberValue) {

    const value =
        String(accountNumberValue || "").trim();

    if (!value) {
        return "—";
    }

    if (value.length <= 4) {
        return value;
    }

    return `•••• ${value.slice(-4)}`;
}


/* ==========================================================
   GET DISPLAY NAME
========================================================== */

function getPublisherDisplayName() {

    return (
        publisherProfile?.displayName ||
        publisherUser?.displayName ||
        publisherUser?.email?.split("@")[0] ||
        "Publisher"
    );
}


/* ==========================================================
   SET PROFILE UI
========================================================== */

function initializeProfileUI() {

    const displayName =
        getPublisherDisplayName();

    const firstLetter =
        displayName
            .trim()
            .charAt(0)
            .toUpperCase() || "P";

    if (sidebarProfileName) {
        sidebarProfileName.textContent =
            displayName;
    }

    if (headerProfileName) {
        headerProfileName.textContent =
            displayName;
    }

    if (sidebarProfileAvatar) {
        sidebarProfileAvatar.textContent =
            firstLetter;
    }

    if (headerProfileAvatar) {
        headerProfileAvatar.textContent =
            firstLetter;
    }
}


/* ==========================================================
   SIDEBAR
========================================================== */

function openSidebar() {

    if (!dashboardSidebar) {
        return;
    }

    dashboardSidebar.classList.add("is-open");

    sidebarOverlay?.classList.add("is-visible");

    document.body.classList.add("sidebar-open");
}


function closeSidebar() {

    dashboardSidebar?.classList.remove("is-open");

    sidebarOverlay?.classList.remove("is-visible");

    document.body.classList.remove("sidebar-open");
}


function initializeSidebar() {

    mobileMenuButton?.addEventListener(
        "click",
        openSidebar
    );

    sidebarCloseButton?.addEventListener(
        "click",
        closeSidebar
    );

    sidebarOverlay?.addEventListener(
        "click",
        closeSidebar
    );


    document
        .querySelectorAll(".navigation-item")
        .forEach((navigationItem) => {

            navigationItem.addEventListener(
                "click",
                closeSidebar
            );

        });


    document.addEventListener(
        "keydown",
        (event) => {

            if (event.key === "Escape") {
                closeSidebar();
            }

        }
    );

}


/* ==========================================================
   NOTIFICATION
========================================================== */

function initializeNotifications() {

    notificationButton?.addEventListener(
        "click",
        () => {

            /*
             * Notification functionality can be connected
             * to the existing Zongo notification system.
             */

        }
    );

    if (notificationCount) {
        notificationCount.classList.add("hidden");
    }

}


/* ==========================================================
   FORM MESSAGE
========================================================== */

function showFormMessage(
    message,
    type = "error"
) {

    if (!withdrawalFormMessage) {
        return;
    }

    withdrawalFormMessage.textContent =
        message;

    withdrawalFormMessage.classList.remove(
        "hidden",
        "success",
        "error"
    );

    withdrawalFormMessage.classList.add(type);
}


function hideFormMessage() {

    if (!withdrawalFormMessage) {
        return;
    }

    withdrawalFormMessage.textContent = "";

    withdrawalFormMessage.classList.add(
        "hidden"
    );

    withdrawalFormMessage.classList.remove(
        "success",
        "error"
    );
}


/* ==========================================================
   FIELD ERRORS
========================================================== */

function clearFieldErrors() {

    [
        withdrawalAmountError,
        withdrawalMethodError,
        bankNameError,
        accountNameError,
        accountNumberError,
        withdrawalAgreementError
    ].forEach((element) => {

        if (element) {
            element.textContent = "";
        }

    });

}


function setFieldError(
    element,
    message
) {

    if (!element) {
        return;
    }

    element.textContent =
        message;
}


/* ==========================================================
   LOAD WITHDRAWAL SETTINGS
========================================================== */

function initializeWithdrawalSettings() {

    if (minimumWithdrawalElement) {

        minimumWithdrawalElement.textContent =
            formatMoney(MINIMUM_WITHDRAWAL);

    }

    if (withdrawalAmount) {

        withdrawalAmount.min =
            String(MINIMUM_WITHDRAWAL);

    }

}


/* ==========================================================
   LOAD SAVED WITHDRAWAL DETAILS
========================================================== */

function loadSavedWithdrawalDetails() {

    const savedDetails =
        localStorage.getItem(
            `adreach_withdrawal_details_${publisherUser?.uid}`
        );

    if (!savedDetails) {
        return;
    }

    try {

        const details =
            JSON.parse(savedDetails);

        if (details.bankName) {
            bankName.value =
                details.bankName;
        }

        if (details.accountName) {
            accountName.value =
                details.accountName;
        }

        if (details.accountNumber) {
            accountNumber.value =
                details.accountNumber;
        }

        if (saveWithdrawalDetails) {
            saveWithdrawalDetails.checked =
                true;
        }

    } catch (error) {

        console.warn(
            "Unable to load saved withdrawal details.",
            error
        );

    }

}


/* ==========================================================
   SAVE WITHDRAWAL DETAILS
========================================================== */

function saveWithdrawalAccountDetails() {

    if (!publisherUser?.uid) {
        return;
    }

    if (!saveWithdrawalDetails?.checked) {

        localStorage.removeItem(
            `adreach_withdrawal_details_${publisherUser.uid}`
        );

        return;
    }

    const details = {

        bankName:
            bankName?.value.trim() || "",

        accountName:
            accountName?.value.trim() || "",

        accountNumber:
            accountNumber?.value.trim() || ""

    };

    localStorage.setItem(
        `adreach_withdrawal_details_${publisherUser.uid}`,
        JSON.stringify(details)
    );

}


/* ==========================================================
   WITHDRAW MAXIMUM
========================================================== */

function initializeMaximumButton() {

    withdrawMaximumButton?.addEventListener(
        "click",
        () => {

            if (!withdrawalAmount) {
                return;
            }

            withdrawalAmount.value =
                Math.max(
                    0,
                    availableBalance
                ).toFixed(2);

            withdrawalAmount.dispatchEvent(
                new Event("input")
            );

        }
    );

}


/* ==========================================================
   WITHDRAWAL METHOD
========================================================== */

function initializeWithdrawalMethod() {

    withdrawalMethod?.addEventListener(
        "change",
        () => {

            const selectedMethod =
                withdrawalMethod.value;

            if (
                selectedMethod ===
                "bank_transfer"
            ) {

                bankDetailsSection?.classList.remove(
                    "hidden"
                );

            } else {

                bankDetailsSection?.classList.add(
                    "hidden"
                );

            }

        }
    );

}


/* ==========================================================
   LOAD PUBLISHER BALANCE
========================================================== */

async function loadPublisherBalance() {

    if (!publisherUser?.uid) {
        return;
    }

    try {

        const publisherRef =
            doc(
                db,
                "publishers",
                publisherUser.uid
            );

        const publisherSnapshot =
            await getDoc(publisherRef);


        if (
            publisherSnapshot.exists()
        ) {

            const publisherData =
                publisherSnapshot.data();

            /*
             * Balance is read from the publisher document
             * when available.
             */

            availableBalance =
                Number(
                    publisherData.availableBalance ??
                    publisherData.balance ??
                    publisherData.withdrawableBalance ??
                    0
                );

        }


        updateBalanceUI();

    } catch (error) {

        console.error(
            "Failed to load publisher balance:",
            error
        );

        updateBalanceUI();

    }

}


/* ==========================================================
   LOAD WITHDRAWALS
========================================================== */

async function loadWithdrawals() {

    if (!publisherUser?.uid) {
        return;
    }

    try {

        const withdrawalsRef =
            collection(
                db,
                "publishers",
                publisherUser.uid,
                WITHDRAWAL_COLLECTION
            );


        let withdrawalSnapshot;


        try {

            const withdrawalsQuery =
                query(
                    withdrawalsRef,
                    orderBy(
                        "createdAt",
                        "desc"
                    ),
                    limit(100)
                );

            withdrawalSnapshot =
                await getDocs(
                    withdrawalsQuery
                );

        } catch (orderError) {

            console.warn(
                "Withdrawal ordered query failed. Using fallback query.",
                orderError
            );

            const fallbackQuery =
                query(
                    withdrawalsRef,
                    limit(100)
                );

            withdrawalSnapshot =
                await getDocs(
                    fallbackQuery
                );

        }


        const withdrawals = [];


        withdrawalSnapshot.forEach(
            (withdrawalDocument) => {

                withdrawals.push({
                    id: withdrawalDocument.id,
                    ...withdrawalDocument.data()
                });

            }
        );


        calculateWithdrawalTotals(
            withdrawals
        );

        renderWithdrawalHistory(
            withdrawals
        );

    } catch (error) {

        console.error(
            "Failed to load withdrawals:",
            error
        );

        renderWithdrawalHistory([]);

    }

}


/* ==========================================================
   CALCULATE WITHDRAWAL TOTALS
========================================================== */

function calculateWithdrawalTotals(
    withdrawals
) {

    pendingWithdrawals = 0;

    totalWithdrawn = 0;


    withdrawals.forEach(
        (withdrawal) => {

            const amount =
                Number(
                    withdrawal.amount ??
                    withdrawal.withdrawalAmount ??
                    0
                );


            const status =
                String(
                    withdrawal.status || ""
                ).toLowerCase();


            if (
                status === "pending" ||
                status === "processing" ||
                status === "review"
            ) {

                pendingWithdrawals +=
                    amount;

            }


            if (
                status === "paid" ||
                status === "completed" ||
                status === "success" ||
                status === "successful"
            ) {

                totalWithdrawn +=
                    amount;

            }

        }
    );


    updateBalanceUI();

}


/* ==========================================================
   UPDATE BALANCE UI
========================================================== */

function updateBalanceUI() {

    if (availableBalanceElement) {

        availableBalanceElement.textContent =
            formatMoney(
                availableBalance
            );

    }


    if (pendingWithdrawalsElement) {

        pendingWithdrawalsElement.textContent =
            formatMoney(
                pendingWithdrawals
            );

    }


    if (totalWithdrawnElement) {

        totalWithdrawnElement.textContent =
            formatMoney(
                totalWithdrawn
            );

    }


    if (withdrawMaximumButton) {

        withdrawMaximumButton.disabled =
            availableBalance < MINIMUM_WITHDRAWAL;

    }

}


/* ==========================================================
   GET WITHDRAWAL STATUS
========================================================== */

function getWithdrawalStatus(
    withdrawal
) {

    const status =
        String(
            withdrawal.status || "pending"
        ).toLowerCase();


    const statusMap = {

        pending: {
            label: "Pending",
            className: "pending"
        },

        processing: {
            label: "Processing",
            className: "processing"
        },

        approved: {
            label: "Approved",
            className: "approved"
        },

        paid: {
            label: "Paid",
            className: "paid"
        },

        completed: {
            label: "Completed",
            className: "paid"
        },

        successful: {
            label: "Successful",
            className: "paid"
        },

        success: {
            label: "Successful",
            className: "paid"
        },

        rejected: {
            label: "Rejected",
            className: "rejected"
        },

        failed: {
            label: "Failed",
            className: "rejected"
        },

        cancelled: {
            label: "Cancelled",
            className: "rejected"
        }

    };


    return (
        statusMap[status] || {
            label:
                status.charAt(0).toUpperCase() +
                status.slice(1),

            className:
                "pending"
        }
    );

}


/* ==========================================================
   RENDER WITHDRAWAL HISTORY
========================================================== */

function renderWithdrawalHistory(
    withdrawals
) {

    if (
        !withdrawalTableBody ||
        !withdrawalMobileList
    ) {
        return;
    }


    withdrawalTableBody.innerHTML = "";

    withdrawalMobileList.innerHTML = "";


    if (!withdrawals.length) {

        withdrawalTableContainer?.classList.add(
            "hidden"
        );

        withdrawalEmptyState?.classList.remove(
            "hidden"
        );

        return;

    }


    withdrawalTableContainer?.classList.remove(
        "hidden"
    );

    withdrawalEmptyState?.classList.add(
        "hidden"
    );


    withdrawals.forEach(
        (withdrawal) => {

            renderWithdrawalTableRow(
                withdrawal
            );

            renderWithdrawalMobileCard(
                withdrawal
            );

        }
    );

}


/* ==========================================================
   RENDER TABLE ROW
========================================================== */

function renderWithdrawalTableRow(
    withdrawal
) {

    const row =
        document.createElement("tr");


    const amount =
        Number(
            withdrawal.amount ??
            withdrawal.withdrawalAmount ??
            0
        );


    const method =
        withdrawal.method ||
        withdrawal.withdrawalMethod ||
        "Bank Transfer";


    const bank =
        withdrawal.bankName ||
        "—";


    const account =
        formatAccountNumber(
            withdrawal.accountNumber
        );


    const status =
        getWithdrawalStatus(
            withdrawal
        );


    row.innerHTML = `

        <td>
            ${escapeHtml(
                formatDate(
                    withdrawal.createdAt
                )
            )}
        </td>

        <td>
            <strong>
                ${escapeHtml(
                    formatMoney(amount)
                )}
            </strong>
        </td>

        <td>
            ${escapeHtml(
                formatWithdrawalMethod(method)
            )}
        </td>

        <td>
            <span class="withdrawal-account">

                <strong>
                    ${escapeHtml(bank)}
                </strong>

                <small>
                    ${escapeHtml(account)}
                </small>

            </span>
        </td>

        <td>

            <span
                class="withdrawal-status ${status.className}"
            >
                ${escapeHtml(status.label)}
            </span>

        </td>

    `;


    withdrawalTableBody.appendChild(
        row
    );

}


/* ==========================================================
   RENDER MOBILE CARD
========================================================== */

function renderWithdrawalMobileCard(
    withdrawal
) {

    const card =
        document.createElement("article");


    card.className =
        "withdrawal-mobile-card";


    const amount =
        Number(
            withdrawal.amount ??
            withdrawal.withdrawalAmount ??
            0
        );


    const method =
        withdrawal.method ||
        withdrawal.withdrawalMethod ||
        "Bank Transfer";


    const bank =
        withdrawal.bankName ||
        "—";


    const account =
        formatAccountNumber(
            withdrawal.accountNumber
        );


    const status =
        getWithdrawalStatus(
            withdrawal
        );


    card.innerHTML = `

        <div class="mobile-withdrawal-top">

            <div>

                <span class="mobile-withdrawal-date">
                    ${escapeHtml(
                        formatDate(
                            withdrawal.createdAt
                        )
                    )}
                </span>

                <strong class="mobile-withdrawal-amount">
                    ${escapeHtml(
                        formatMoney(amount)
                    )}
                </strong>

            </div>

            <span
                class="withdrawal-status ${status.className}"
            >
                ${escapeHtml(status.label)}
            </span>

        </div>


        <div class="mobile-withdrawal-details">

            <div>

                <span>
                    Method
                </span>

                <strong>
                    ${escapeHtml(
                        formatWithdrawalMethod(method)
                    )}
                </strong>

            </div>


            <div>

                <span>
                    Bank
                </span>

                <strong>
                    ${escapeHtml(bank)}
                </strong>

            </div>


            <div>

                <span>
                    Account
                </span>

                <strong>
                    ${escapeHtml(account)}
                </strong>

            </div>

        </div>

    `;


    withdrawalMobileList.appendChild(
        card
    );

}


/* ==========================================================
   FORMAT WITHDRAWAL METHOD
========================================================== */

function formatWithdrawalMethod(
    method
) {

    const value =
        String(method || "")
            .toLowerCase();


    if (
        value === "bank_transfer" ||
        value === "bank transfer"
    ) {

        return "Bank Transfer";

    }


    return method || "Bank Transfer";

}


/* ==========================================================
   ESCAPE HTML
========================================================== */

function escapeHtml(value) {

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
   VALIDATE WITHDRAWAL
========================================================== */

function validateWithdrawal() {

    clearFieldErrors();

    hideFormMessage();


    let isValid = true;


    const amount =
        Number(
            withdrawalAmount?.value
        );


    if (
        !Number.isFinite(amount) ||
        amount <= 0
    ) {

        setFieldError(
            withdrawalAmountError,
            "Enter a valid withdrawal amount."
        );

        isValid = false;

    } else if (
        amount < MINIMUM_WITHDRAWAL
    ) {

        setFieldError(
            withdrawalAmountError,
            `Minimum withdrawal is ${formatMoney(MINIMUM_WITHDRAWAL)}.`
        );

        isValid = false;

    } else if (
        amount > availableBalance
    ) {

        setFieldError(
            withdrawalAmountError,
            "The withdrawal amount cannot exceed your available balance."
        );

        isValid = false;

    }


    if (!withdrawalMethod?.value) {

        setFieldError(
            withdrawalMethodError,
            "Select a withdrawal method."
        );

        isValid = false;

    }


    if (
        withdrawalMethod?.value ===
        "bank_transfer"
    ) {

        const bank =
            bankName?.value.trim();

        const account =
            accountName?.value.trim();

        const number =
            accountNumber?.value.trim();


        if (!bank) {

            setFieldError(
                bankNameError,
                "Enter your bank name."
            );

            isValid = false;

        }


        if (!account) {

            setFieldError(
                accountNameError,
                "Enter the account name."
            );

            isValid = false;

        }


        if (!number) {

            setFieldError(
                accountNumberError,
                "Enter your account number."
            );

            isValid = false;

        } else if (
            !/^\d{6,20}$/.test(number)
        ) {

            setFieldError(
                accountNumberError,
                "Enter a valid account number."
            );

            isValid = false;

        }

    }


    if (
        !withdrawalAgreement?.checked
    ) {

        setFieldError(
            withdrawalAgreementError,
            "You must confirm that your withdrawal information is correct."
        );

        isValid = false;

    }


    return {
        isValid,
        amount
    };

}


/* ==========================================================
   SET SUBMITTING STATE
========================================================== */

function setSubmittingState(
    submitting
) {

    withdrawalSubmitting =
        submitting;


    if (submitWithdrawalButton) {

        submitWithdrawalButton.disabled =
            submitting;

    }


    if (submitWithdrawalButtonText) {

        submitWithdrawalButtonText.textContent =
            submitting
                ? "Submitting..."
                : "Request Withdrawal";

    }


    if (submitWithdrawalButtonLoader) {

        submitWithdrawalButtonLoader.classList.toggle(
            "hidden",
            !submitting
        );

    }

}


/* ==========================================================
   SUBMIT WITHDRAWAL
========================================================== */

async function submitWithdrawal(
    event
) {

    event.preventDefault();


    if (withdrawalSubmitting) {
        return;
    }


    const validation =
        validateWithdrawal();


    if (!validation.isValid) {

        showFormMessage(
            "Please correct the highlighted fields.",
            "error"
        );

        return;

    }


    if (!publisherUser?.uid) {

        showFormMessage(
            "Your account session is not available. Please sign in again.",
            "error"
        );

        return;

    }


    setSubmittingState(true);


    try {

        const amount =
            validation.amount;


        const method =
            withdrawalMethod.value;


        const withdrawalData = {

            uid:
                publisherUser.uid,

            email:
                publisherUser.email || "",

            displayName:
                getPublisherDisplayName(),

            amount:

                Number(
                    amount.toFixed(2)
                ),

            method,

            status:
                "pending",

            bankName:
                bankName.value.trim(),

            accountName:
                accountName.value.trim(),

            accountNumber:
                accountNumber.value.trim(),

            createdAt:
                serverTimestamp(),

            updatedAt:
                serverTimestamp()

        };


        const withdrawalsRef =
            collection(
                db,
                "publishers",
                publisherUser.uid,
                WITHDRAWAL_COLLECTION
            );


        /*
         * This creates a NEW withdrawal request.
         *
         * Existing withdrawal records are never updated
         * or deleted from the publisher dashboard.
         *
         * Firestore security rules should ensure that
         * only permitted request creation is allowed and
         * that financial processing remains admin-controlled.
         */

        await addDoc(
            withdrawalsRef,
            withdrawalData
        );


        saveWithdrawalAccountDetails();


        showFormMessage(
            "Your withdrawal request has been submitted successfully.",
            "success"
        );


        withdrawalForm?.reset();


        if (bankDetailsSection) {

            bankDetailsSection.classList.remove(
                "hidden"
            );

        }


        await loadWithdrawals();


    } catch (error) {

        console.error(
            "Failed to submit withdrawal:",
            error
        );


        if (
            error?.code ===
            "permission-denied"
        ) {

            showFormMessage(
                "Your withdrawal request could not be submitted because your account does not have permission to create withdrawal requests.",
                "error"
            );

        } else {

            showFormMessage(
                "Unable to submit your withdrawal request. Please try again.",
                "error"
            );

        }

    } finally {

        setSubmittingState(false);

    }

}


/* ==========================================================
   AMOUNT INPUT
========================================================== */

function initializeAmountInput() {

    withdrawalAmount?.addEventListener(
        "input",
        () => {

            const amount =
                Number(
                    withdrawalAmount.value
                );


            if (
                amount >
                availableBalance
            ) {

                withdrawalAmountError.textContent =
                    "Amount exceeds your available balance.";

            } else {

                withdrawalAmountError.textContent =
                    "";

            }

        }
    );

}


/* ==========================================================
   LOGOUT
========================================================== */

function initializeLogout() {

    logoutButton?.addEventListener(
        "click",
        async () => {

            try {

                await logoutUser();

            } catch (error) {

                console.error(
                    "Logout failed:",
                    error
                );

            }

        }
    );

}


/* ==========================================================
   INITIALIZE PUBLISHER WITHDRAWAL
========================================================== */

export async function initializePublisherWithdrawal() {

    if (dashboardApp) {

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


        if (!publisherUser?.uid) {

            throw new Error(
                "Publisher account could not be identified."
            );

        }


        initializeProfileUI();

        initializeSidebar();

        initializeNotifications();

        initializeWithdrawalSettings();

        initializeMaximumButton();

        initializeWithdrawalMethod();

        initializeAmountInput();

        initializeLogout();

        loadSavedWithdrawalDetails();


        await Promise.all([
            loadPublisherBalance(),
            loadWithdrawals()
        ]);


    } catch (error) {

        console.error(
            "Failed to initialize publisher withdrawal:",
            error
        );

        showFormMessage(
            "Unable to load your withdrawal page. Please refresh and try again.",
            "error"
        );

    } finally {

        if (dashboardApp) {

            dashboardApp.classList.remove(
                "is-loading"
            );

        }

    }

}


/* ==========================================================
   FORM EVENT
========================================================== */

withdrawalForm?.addEventListener(
    "submit",
    submitWithdrawal
);


/* ==========================================================
   INITIALIZE
========================================================== */

initializePublisherWithdrawal();

