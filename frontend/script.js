// =========================================================
// CAREERGAP FRONTEND
// =========================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        // Compact about panel: native dialog supplies modal focus
        // containment and Escape dismissal without extra controls.
        const aboutTrigger = document.getElementById(
            "about-careergap-trigger"
        );
        const aboutDialog = document.getElementById(
            "about-careergap-dialog"
        );

        if (aboutTrigger && aboutDialog) {
            aboutTrigger.addEventListener("click", function () {
                aboutDialog.showModal();
                aboutDialog.focus({ preventScroll: true });
            });

            aboutDialog.addEventListener("click", function (event) {
                const bounds = aboutDialog.getBoundingClientRect();
                if (
                    event.target === aboutDialog &&
                    (event.clientX < bounds.left ||
                     event.clientX > bounds.right ||
                     event.clientY < bounds.top ||
                     event.clientY > bounds.bottom)
                ) {
                    aboutDialog.close();
                }
            });

            aboutDialog.addEventListener("close", function () {
                aboutTrigger.focus({ preventScroll: true });
            });
        }

        // =================================================
        // ELEMENTS
        // =================================================

        const addProjectButton =
            document.getElementById("add-project");

        const projectsContainer =
            document.getElementById("projects-container");

        const analyzeButton =
            document.getElementById("analyze-button");

        const analyzeStatus =
            document.getElementById("analyze-status");

        const resumeInput =
            document.getElementById("resume");

        const jobDescriptionInput =
            document.getElementById("job-description");

        const resumeFileInput =
            document.getElementById("resume-file");

        const jobDescriptionFileInput =
            document.getElementById("job-description-file");

        const resumeUploadButton =
            document.getElementById("resume-upload-button");

        const jobDescriptionUploadButton =
            document.getElementById(
                "job-description-upload-button"
            );

        const resumeUploadStatus =
            document.getElementById(
                "resume-upload-status"
            );

        const jobDescriptionUploadStatus =
            document.getElementById(
                "job-description-upload-status"
            );

        const resultsSection =
            document.getElementById("results");

        const analysisTabs =
            document.getElementById("analysis-tabs");

        const currentAnalysisTab =
            document.getElementById(
                "current-analysis-tab"
            );

        const historyTab =
            document.getElementById("history-tab");

        const savedAnalysisTab =
            document.getElementById(
                "saved-analysis-tab"
            );
        const savedAnalysisSection =
            document.getElementById(
            "saved-analysis"
            );

        const savedResultsContent =
            document.getElementById(
            "saved-results-content"
            );

        const analysisHistorySection =
            document.getElementById(
                "analysis-history"
            );

        const resultsContent =
            document.getElementById("results-content");

        const loadingSection =
            document.getElementById("loading");

        const analysisHistoryList =
            document.getElementById(
                "analysis-history-list"
            );

        // =================================================
        // THEME TOGGLE
        // =================================================

        const themeToggle = document.getElementById("theme-toggle");

        let currentTheme = "light";
        let themeTransitionToken = 0;

        // Initialize theme before any rendering to avoid flash
        function initTheme() {
            let savedTheme = null;
            try {
                savedTheme = localStorage.getItem("theme");
            } catch (_) {
                // Private browsing or storage disabled — ignore
            }
            const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
            const theme = savedTheme || (prefersDark ? "dark" : "light");
            applyTheme(theme);
        }

        function applyTheme(theme) {
            currentTheme = theme;
            document.documentElement.setAttribute("data-theme", theme);
            try {
                localStorage.setItem("theme", theme);
            } catch (_) {
                // Private browsing or storage disabled — ignore
            }
            if (themeToggle) {
                themeToggle.setAttribute("aria-pressed", theme === "dark");
                themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
            }
        }

        function prefersReducedMotion() {
            return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        }

        function sweepThemeFromToggle(toggle, newTheme) {
            const root = document.documentElement;
            const rect = toggle.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const radius =
                Math.hypot(
                    Math.max(centerX, window.innerWidth - centerX),
                    Math.max(centerY, window.innerHeight - centerY)
                ) + 32;

            const token = ++themeTransitionToken;

            root.classList.remove("theme-to-dark", "theme-to-light");
            root.classList.add(
                newTheme === "dark" ? "theme-to-dark" : "theme-to-light"
            );

            let transition;
            try {
                transition = document.startViewTransition(function () {
                    root.classList.add("theme-sweeping");
                    applyTheme(newTheme);
                });
            } catch (_) {
                root.classList.remove(
                    "theme-sweeping",
                    "theme-to-dark",
                    "theme-to-light"
                );
                applyTheme(newTheme);
                return;
            }

            transition.ready
                .then(function () {
                    if (token !== themeTransitionToken) {
                        return;
                    }
                    root.animate(
                        {
                            clipPath: [
                                "circle(0px at " + centerX + "px " + centerY + "px)",
                                "circle(" + radius + "px at " + centerX + "px " + centerY + "px)"
                            ]
                        },
                        {
                            duration: 750,
                            easing: "cubic-bezier(0.65, 0, 0.35, 1)",
                            pseudoElement: "::view-transition-new(root)"
                        }
                    );
                })
                .catch(function () {
                    // A skipped transition rejects ready; the theme is applied.
                });

            transition.updateCallbackDone.catch(function () {
                // Keep an unlikely callback rejection from going unhandled.
            });

            function cleanUp() {
                if (token !== themeTransitionToken) {
                    return;
                }
                root.classList.remove(
                    "theme-sweeping",
                    "theme-to-dark",
                    "theme-to-light"
                );
            }

            transition.finished.then(cleanUp).catch(cleanUp);
        }

        function toggleTheme(event) {
            const newTheme = currentTheme === "dark" ? "light" : "dark";
            currentTheme = newTheme;

            const toggle =
                event && event.currentTarget ? event.currentTarget : themeToggle;

            if (
                !toggle ||
                typeof document.startViewTransition !== "function" ||
                prefersReducedMotion()
            ) {
                applyTheme(newTheme);
                return;
            }

            sweepThemeFromToggle(toggle, newTheme);
        }

        // Initialize immediately
        initTheme();

        // Toggle handler
        if (themeToggle) {
            themeToggle.addEventListener("click", toggleTheme);
        }

        // =================================================
        // INTERVIEW STUDIO ELEMENTS
        // =================================================

        const interviewStudioSection =
            document.getElementById("interview-studio");

        const interviewSetupForm =
            document.getElementById("interview-setup-form");

        const interviewModeSelectEl =
            document.getElementById("interview-mode-select");
        const interviewModeInput =
            document.getElementById("interview-mode");
        const interviewModeTrigger =
            document.querySelector("#interview-mode-select .custom-select-trigger");
        const interviewModeOptions =
            document.querySelector("#interview-mode-select .custom-select-options");

        const interviewTargetRoleInput =
            document.getElementById("interview-target-role");

        const interviewResumeSelectEl =
            document.getElementById("interview-resume-select");
        const interviewResumeInput =
            document.getElementById("interview-resume");
        const interviewResumeTrigger =
            document.querySelector("#interview-resume-select .custom-select-trigger");
        const interviewResumeOptions =
            document.querySelector("#interview-resume-select .custom-select-options");

        const interviewGenerateBtn =
            document.getElementById("interview-generate-btn");

        const interviewSetupError =
            document.getElementById("interview-setup-error");

        const interviewQuestionsPanel =
            document.getElementById("interview-questions");

        const interviewProgressText =
            document.getElementById("interview-progress-text");

        const interviewProgressFill =
            document.getElementById("interview-progress-fill");

        const interviewRestartBtn =
            document.getElementById("interview-restart-btn");

        const interviewForm =
            document.getElementById("interview-form");

        const interviewQuestionList =
            document.getElementById("interview-question-list");

        const interviewSaveDraftBtn =
            document.getElementById("interview-save-draft-btn");

        const interviewSubmitBtn =
            document.getElementById("interview-submit-btn");

        const interviewFeedbackModal =
            document.getElementById("interview-feedback-modal");

        // The feedback panel says aria-modal, so it has to behave like
        // one: focus goes in when it opens, Tab stays inside, Escape
        // closes it, and closing hands focus back to what opened it.
        let interviewFeedbackOpener = null;
        let interviewFeedbackKeyHandler = null;

        function openInterviewFeedbackModal() {
            interviewFeedbackOpener =
                document.activeElement instanceof HTMLElement
                    ? document.activeElement
                    : null;
            interviewFeedbackModal.classList.remove("hidden");
            const panel = interviewFeedbackModal.querySelector(
                ".interview-modal-content"
            );
            if (panel) {
                panel.focus({ preventScroll: true });
            }
            if (interviewFeedbackKeyHandler) {
                return;
            }
            interviewFeedbackKeyHandler = function (event) {
                if (event.key === "Escape") {
                    event.preventDefault();
                    closeInterviewFeedbackModal();
                    return;
                }
                if (event.key !== "Tab") {
                    return;
                }
                const stops = Array.prototype.filter.call(
                    interviewFeedbackModal.querySelectorAll(
                        'button, [href], input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])'
                    ),
                    function (el) {
                        return !el.disabled && el.getClientRects().length > 0;
                    }
                );
                if (!stops.length) {
                    return;
                }
                const first = stops[0];
                const last = stops[stops.length - 1];
                if (!interviewFeedbackModal.contains(document.activeElement)) {
                    event.preventDefault();
                    first.focus();
                    return;
                }
                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            };
            document.addEventListener("keydown", interviewFeedbackKeyHandler);
        }

        function closeInterviewFeedbackModal() {
            interviewFeedbackModal.classList.add("hidden");
            if (interviewFeedbackKeyHandler) {
                document.removeEventListener(
                    "keydown",
                    interviewFeedbackKeyHandler
                );
                interviewFeedbackKeyHandler = null;
            }
            if (
                interviewFeedbackOpener &&
                document.contains(interviewFeedbackOpener) &&
                interviewFeedbackOpener.focus
            ) {
                interviewFeedbackOpener.focus({ preventScroll: true });
            }
            interviewFeedbackOpener = null;
        }

        const interviewFeedbackBody =
            document.getElementById("interview-feedback-body");

        const interviewModalClose =
            document.getElementById("interview-modal-close");

        const interviewHistoryList =
            document.getElementById("interview-history-list");

        const interviewHistoryEmpty =
            document.getElementById("interview-history-empty");

        const interviewHistoryLoading =
            document.getElementById("interview-history-loading");

        const interviewHistoryError =
            document.getElementById("interview-history-error");

        const interviewHistory =
            document.getElementById("interview-history");
        const interviewReview =
            document.getElementById("interview-review");
        const interviewReviewBody =
            document.getElementById("interview-review-body");
        const interviewReviewBack =
            document.getElementById("interview-review-back");

        // =================================================
        // READING PROGRESS
        // =================================================
        // One hairline on the top edge, filled by how far the page
        // has been read. It reports position, so it is updated from
        // the scroll itself and never animates on its own.

        (function initReadProgress() {
            const bar = document.createElement("div");
            bar.className = "cg-read-progress";
            bar.setAttribute("aria-hidden", "true");
            document.body.appendChild(bar);

            let frame = 0;

            function paint() {
                frame = 0;
                const doc = document.documentElement;
                const scrollable =
                    doc.scrollHeight - window.innerHeight;
                const ratio =
                    scrollable > 0
                        ? Math.min(
                              1,
                              Math.max(0, window.scrollY / scrollable)
                          )
                        : 0;
                bar.style.transform =
                    "scaleX(" + ratio.toFixed(4) + ")";
            }

            function schedule() {
                if (!frame) {
                    frame = window.requestAnimationFrame(paint);
                }
            }

            window.addEventListener("scroll", schedule, {
                passive: true
            });
            window.addEventListener("resize", schedule);
            paint();
        })();

        // =================================================
        // THE PAW MENU
        // =================================================
        // One panel for the page. The paw is the last cell of the
        // desktop pill and a circle in the phone logo row, where
        // it takes over the theme and account icons.
        //
        // The panel repeats the four sections so a phone has one
        // place for everything, but it never becomes the only
        // route to a section: the tabs stay in the bar and every
        // section is still one tap away.
        //
        // Everything it offers already exists elsewhere, so each
        // row forwards to the control that already owns the
        // behaviour - the nav buttons, the account menu items and
        // the theme toggle's own sweep. Nothing is reimplemented.

        const navMenu = document.getElementById("nav-menu");

        const navMenuTriggers = [
            document.getElementById("menu-toggle"),
            document.getElementById("menu-toggle-phone")
        ].filter(Boolean);

        if (navMenu && navMenuTriggers.length) {

            const navMenuClose =
                document.getElementById("nav-menu-close");

            const navMenuSections =
                Array.from(
                    navMenu.querySelectorAll(".nav-menu-section")
                );

            const navMenuThemeButtons =
                Array.from(
                    navMenu.querySelectorAll("[data-menu-theme]")
                );

            const navMenuAccountRows =
                Array.from(
                    navMenu.querySelectorAll("[data-account]")
                );

            const navMenuLogin =
                document.getElementById("nav-menu-login");

            const navMenuAvatar =
                document.getElementById("nav-menu-avatar");

            const navMenuName =
                document.getElementById("nav-menu-name");

            const navMenuEmail =
                document.getElementById("nav-menu-email");

            const navMenuPhone =
                window.matchMedia("(max-width: 700px)");

            let navMenuOpener = null;

            function navMenuIsOpen() {
                return !navMenu.hidden;
            }

            function syncNavMenuTheme() {
                navMenuThemeButtons.forEach(function (button) {
                    const on =
                        button.getAttribute("data-menu-theme") ===
                        currentTheme;
                    button.classList.toggle("is-on", on);
                    button.setAttribute(
                        "aria-pressed",
                        on ? "true" : "false"
                    );
                });
            }

            function syncNavMenuSection() {
                const active =
                    document.querySelector(
                        ".primary-nav-btn.active"
                    );
                const view = active
                    ? active.getAttribute("data-view")
                    : "";

                navMenuSections.forEach(function (button) {
                    const on =
                        button.getAttribute("data-view") === view;
                    button.classList.toggle("is-on", on);
                    if (on) {
                        button.setAttribute("aria-current", "page");
                    } else {
                        button.removeAttribute("aria-current");
                    }
                });
            }

            function syncNavMenuAccount() {
                const nameSource =
                    document.getElementById("menu-user-name");
                const emailSource =
                    document.getElementById("menu-user-email");
                const avatarSource =
                    document.querySelector(".profile-menu-avatar");

                const name = nameSource
                    ? nameSource.textContent.trim()
                    : "";
                const email = emailSource
                    ? emailSource.textContent.trim()
                    : "";
                const avatar = avatarSource
                    ? avatarSource.textContent.trim()
                    : "";
                const signedIn = Boolean(name || email);

                navMenu.classList.toggle(
                    "nav-menu--guest",
                    !signedIn
                );

                if (navMenuName) {
                    navMenuName.textContent =
                        name || email || "Not signed in";
                }
                if (navMenuEmail) {
                    navMenuEmail.textContent = signedIn
                        ? email
                        : "Sign in to save your work";
                }
                if (navMenuAvatar) {
                    navMenuAvatar.textContent = avatar || "?";
                    navMenuAvatar.style.backgroundImage =
                        avatarSource &&
                        avatarSource.style.backgroundImage
                            ? avatarSource.style.backgroundImage
                            : "none";
                }
            }

            function placeNavMenu(trigger) {
                const rect = trigger.getBoundingClientRect();

                if (navMenuPhone.matches) {
                    const capsule =
                        document.querySelector(
                            ".primary-nav-scroll"
                        );
                    const anchor = capsule
                        ? capsule.getBoundingClientRect().bottom
                        : rect.bottom;

                    navMenu.style.left = "16px";
                    navMenu.style.right = "16px";
                    navMenu.style.width = "auto";
                    navMenu.style.top =
                        Math.round(anchor + 10) + "px";
                    navMenu.style.maxHeight =
                        Math.max(
                            220,
                            window.innerHeight - anchor - 26
                        ) + "px";
                    return;
                }

                navMenu.style.left = "auto";
                navMenu.style.right =
                    Math.round(window.innerWidth - rect.right) + "px";
                navMenu.style.width = "340px";
                navMenu.style.top =
                    Math.round(rect.bottom + 12) + "px";
                navMenu.style.maxHeight =
                    Math.max(
                        220,
                        window.innerHeight - rect.bottom - 40
                    ) + "px";
            }

            function openNavMenu(trigger) {
                navMenuOpener = trigger;
                syncNavMenuTheme();
                syncNavMenuSection();
                syncNavMenuAccount();
                navMenu.hidden = false;
                placeNavMenu(trigger);

                navMenuTriggers.forEach(function (button) {
                    button.setAttribute(
                        "aria-expanded",
                        button === trigger ? "true" : "false"
                    );
                });

                // Focus the panel itself, not its close button: the
                // menu opens on a tap, and a ring on the X would read
                // as a warning. Tab still reaches every row.
                navMenu.focus({ preventScroll: true });
            }

            function closeNavMenu(returnFocus) {
                if (!navMenuIsOpen()) {
                    return;
                }

                navMenu.hidden = true;
                navMenuTriggers.forEach(function (button) {
                    button.setAttribute("aria-expanded", "false");
                });

                if (returnFocus && navMenuOpener) {
                    navMenuOpener.focus({ preventScroll: true });
                }
                navMenuOpener = null;
            }

            navMenuTriggers.forEach(function (trigger) {
                trigger.addEventListener("click", function (event) {
                    event.stopPropagation();
                    if (
                        navMenuIsOpen() &&
                        navMenuOpener === trigger
                    ) {
                        closeNavMenu(true);
                        return;
                    }
                    openNavMenu(trigger);
                });
            });

            if (navMenuClose) {
                navMenuClose.addEventListener("click", function () {
                    closeNavMenu(true);
                });
            }

            document.addEventListener("pointerdown", function (event) {
                if (!navMenuIsOpen()) {
                    return;
                }
                if (navMenu.contains(event.target)) {
                    return;
                }
                const onTrigger = navMenuTriggers.some(
                    function (button) {
                        return button.contains(event.target);
                    }
                );
                if (onTrigger) {
                    return;
                }
                closeNavMenu(false);
            });

            document.addEventListener("keydown", function (event) {
                if (event.key === "Escape" && navMenuIsOpen()) {
                    closeNavMenu(true);
                }
            });

            // Tabbing out of the panel closes it, the way a tap
            // outside does. Without this the panel stayed open while
            // focus walked into the page underneath it, so a keyboard
            // user was reading a page they could not see.
            navMenu.addEventListener("focusout", function (event) {
                if (!navMenuIsOpen()) {
                    return;
                }
                const next = event.relatedTarget;
                // Only a focus that lands somewhere else closes it. A
                // tap on the panel's own text leaves focus on the page
                // body with no related target, and that must not count
                // as leaving.
                if (!next) {
                    return;
                }
                if (
                    navMenu.contains(next) ||
                    navMenuTriggers.some(function (button) {
                        return button === next;
                    })
                ) {
                    return;
                }
                closeNavMenu(false);
            });

            // On a phone the capsule rises to the top edge on scroll,
            // which would leave the panel floating over the wrong
            // thing. Closing it keeps the two together.
            window.addEventListener(
                "scroll",
                function () {
                    if (navMenuIsOpen() && navMenuPhone.matches) {
                        closeNavMenu(false);
                    }
                },
                { passive: true }
            );

            window.addEventListener("resize", function () {
                if (!navMenuIsOpen()) {
                    return;
                }
                if (navMenuOpener) {
                    placeNavMenu(navMenuOpener);
                }
            });

            navMenuSections.forEach(function (button) {
                button.addEventListener("click", function () {
                    const view = button.getAttribute("data-view");
                    const target = view
                        ? document.querySelector(
                              '.primary-nav-btn[data-view="' +
                                  view +
                                  '"]'
                          )
                        : null;
                    closeNavMenu(false);
                    if (target) {
                        target.click();
                    }
                });
            });

            // The sweep applies the theme inside a view transition,
            // so the pressed state follows the attribute rather than
            // the click: one observer keeps the menu and the top-bar
            // toggle in step whichever one changed the theme.
            new MutationObserver(syncNavMenuTheme).observe(
                document.documentElement,
                { attributes: true, attributeFilter: ["data-theme"] }
            );

            navMenuThemeButtons.forEach(function (button) {
                button.addEventListener("click", function () {
                    const theme =
                        button.getAttribute("data-menu-theme");
                    if (!theme || theme === currentTheme) {
                        return;
                    }
                    if (
                        typeof document.startViewTransition ===
                            "function" &&
                        !prefersReducedMotion()
                    ) {
                        sweepThemeFromToggle(button, theme);
                    } else {
                        applyTheme(theme);
                    }
                });
            });

            navMenuAccountRows.forEach(function (button) {
                button.addEventListener("click", function () {
                    const target = document.getElementById(
                        button.getAttribute("data-account")
                    );
                    closeNavMenu(false);
                    if (target) {
                        target.click();
                    }
                });
            });

            if (navMenuLogin) {
                navMenuLogin.addEventListener("click", function () {
                    window.location.href = "login.html";
                });
            }
        }

        // =================================================
        // DASHBOARD NAVIGATION
        // =================================================

        const primaryNavButtons =
            Array.from(
                document.querySelectorAll(
                    ".primary-nav-btn"
                )
            );

        // =================================================
        // PHONE NAV CAPSULE
        // =================================================
        // At 700px and narrower the tabs live in one rounded
        // capsule that scrolls sideways: a glider pill slides to
        // the active tab and the capsule scrolls it into view.
        // Wider screens keep the desktop pill untouched.

        const primaryNavScroll =
            document.querySelector(
                ".primary-nav-scroll"
            );

        const primaryNavGlider =
            document.querySelector(
                ".primary-nav-glider"
            );

        const mobileNavQuery =
            window.matchMedia(
                "(max-width: 700px)"
            );

        const navMotionQuery =
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            );

        function activeNavButton() {
            return primaryNavButtons.find(
                function (button) {
                    return button.classList.contains(
                        "active"
                    );
                }
            );
        }

        function updatePrimaryNavGlider(animate) {
            if (
                !primaryNavGlider ||
                !mobileNavQuery.matches
            ) {
                return;
            }

            const button = activeNavButton();
            if (!button) {
                return;
            }

            if (!animate) {
                primaryNavGlider.classList.add(
                    "no-transition"
                );
            }

            primaryNavGlider.style.transform =
                "translateX(" +
                button.offsetLeft +
                "px)";
            primaryNavGlider.style.width =
                button.offsetWidth + "px";

            if (!animate) {
                // Force a reflow so the next slide animates.
                void primaryNavGlider.offsetWidth;
                primaryNavGlider.classList.remove(
                    "no-transition"
                );
            }
        }

        function scrollPrimaryNavActive() {
            if (
                !primaryNavScroll ||
                !mobileNavQuery.matches
            ) {
                return;
            }

            const button = activeNavButton();
            if (!button) {
                return;
            }

            const margin = 24;
            const viewWidth =
                primaryNavScroll.clientWidth;
            const buttonLeft = button.offsetLeft;
            const buttonRight =
                buttonLeft + button.offsetWidth;
            const current =
                primaryNavScroll.scrollLeft;

            let target = null;

            if (buttonLeft - current < margin) {
                target = Math.max(
                    0,
                    buttonLeft - margin
                );
            } else if (
                buttonRight - current >
                viewWidth - margin
            ) {
                target =
                    buttonRight - viewWidth + margin;
            }

            if (
                target !== null &&
                Math.abs(target - current) > 1
            ) {
                primaryNavScroll.scrollTo({
                    left: target,
                    behavior: navMotionQuery.matches
                        ? "auto"
                        : "smooth",
                });
            }
        }

        function updatePrimaryNavFade() {
            if (!primaryNavScroll) {
                return;
            }

            const maxScroll =
                primaryNavScroll.scrollWidth -
                primaryNavScroll.clientWidth;

            primaryNavScroll.classList.toggle(
                "nav-no-overflow",
                maxScroll <= 4
            );

            primaryNavScroll.classList.toggle(
                "nav-scrolled",
                primaryNavScroll.scrollLeft > 4
            );
            primaryNavScroll.classList.toggle(
                "nav-scroll-end",
                maxScroll > 4 &&
                primaryNavScroll.scrollLeft >=
                    maxScroll - 4
            );
        }

        if (primaryNavScroll) {
            primaryNavScroll.addEventListener(
                "scroll",
                updatePrimaryNavFade,
                { passive: true }
            );

            window.addEventListener(
                "resize",
                function () {
                    updatePrimaryNavGlider(false);
                    scrollPrimaryNavActive();
                    updatePrimaryNavFade();
                }
            );

            updatePrimaryNavGlider(false);
            updatePrimaryNavFade();

            if (document.fonts?.ready) {
                document.fonts.ready.then(
                    function () {
                        updatePrimaryNavGlider(
                            false
                        );
                        updatePrimaryNavFade();
                    }
                );
            }
        }

        const subnav =
            document.getElementById(
                "analysis-subnav"
            );

        const subnavTabs =
            Array.from(
                document.querySelectorAll(
                    ".analysis-subnav-tab"
                )
            );

        const analyzeSection =
            document.getElementById(
                "analyze"
            );

        const resumeBuilderSection =
            document.getElementById(
                "resume-builder"
            );

        const brandLink =
            document.querySelector(
                ".brand"
            );

        let activeWorkspace = "analyze";

        let interviewStudio = null;

        let analysisHistoryData = [];
        let currentAnalysis = null;

        function setActiveWorkspace(view) {

            // Guard: prevent navigation away from Interview Studio if there are unsaved answers
            if (
                activeWorkspace === "interview-studio" &&
                view !== "interview-studio" &&
                interviewStudio?.hasUnsavedAnswers?.()
            ) {
                const confirmed = window.confirm(
                    "You have unsaved interview answers. Leave anyway?"
                );
                if (!confirmed) {
                    return; // Abort navigation - keep current view active
                }
            }

            activeWorkspace = view;

            primaryNavButtons.forEach(
                function (button) {

                    const isActive =
                        button.dataset.view === view;

                    button.classList.toggle(
                        "active",
                        isActive
                    );

                    button.setAttribute(
                        "aria-current",
                        isActive
                            ? "page"
                            : "false"
                    );
                }
            );

            updatePrimaryNavGlider(true);
            scrollPrimaryNavActive();

            const onAnalyze =
                view === "analyze";

            // Hide all major sections first - this ensures clean state transitions
            if (analyzeSection) {
                analyzeSection.classList.toggle(
                    "hidden",
                    !onAnalyze
                );
            }

            if (resumeBuilderSection) {
                resumeBuilderSection.classList.toggle(
                    "hidden",
                    view !== "resume-builder"
                );
            }

            if (interviewStudioSection) {
                interviewStudioSection.classList.toggle(
                    "hidden",
                    view !== "interview-studio"
                );
            }

            if (resultsSection) {
                resultsSection.classList.add("hidden");
            }

            if (analysisHistorySection) {
                analysisHistorySection.classList.add("hidden");
            }

            if (savedAnalysisSection) {
                savedAnalysisSection.classList.add("hidden");
            }

            if (analysisTabs) {
                analysisTabs.classList.toggle(
                    "hidden",
                    view === "resume-builder" || view === "interview-studio"
                );
            }

            // Reset interview studio internal panels when leaving or entering
            if (view !== "interview-studio") {
                interviewStudio?.resetPanels?.();
            } else {
                // Entering interview studio - reset to initial state
                interviewStudio?.resetPanels?.();
                // Load resumes into the resume selector
                interviewStudio?.loadResumesIntoSelector();
                // Load history
                interviewStudio?.loadHistory();
            }

            if (onAnalyze) {
                setAnalysisView("current");
                return;
            }

            if (view === "saved-analyses") {
                setAnalysisView("history");
                loadAnalysisHistory();
                return;
            }

            // Clear analysis tab states for non-analyze views
            if (currentAnalysisTab) {
                currentAnalysisTab.classList.remove("active");
                currentAnalysisTab.removeAttribute("aria-current");
            }
            if (historyTab) {
                historyTab.classList.remove("active");
                historyTab.removeAttribute("aria-current");
            }
            if (savedAnalysisTab) {
                savedAnalysisTab.classList.remove("active");
                savedAnalysisTab.removeAttribute("aria-current");
            }

            syncSubnavState();
        }

        function scrollToWorkspace(view) {

            let target = null;

            if (view === "analyze") {
                target = analyzeSection;
            } else if (
                view === "resume-builder"
            ) {
                target = resumeBuilderSection;
            } else if (
                view === "saved-analyses"
            ) {
                /* The saved-analyses page opens on its own switcher row,
                   not on the list below it: the Current / Previous tabs
                   belong to that page, and landing past them tucked them
                   under the sticky navbar. */
                target =
                    analysisTabs ||
                    analysisHistorySection;
            } else if (
                view === "interview-studio"
            ) {
                target = interviewStudioSection;
            }

            if (!target) {
                return;
            }

            const reduced =
                window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches;

            /* Land the section just under the docked capsule rather
               than at the very top of the viewport: scrolling to the
               top left the tail of the previous section peeking above
               the new one, cut by the screen edge and the floating
               nav. */
            const capsule =
                document.querySelector(".primary-nav");

            const capsuleBottom = capsule
                ? capsule.getBoundingClientRect().bottom
                : 0;

            const landing =
                target.getBoundingClientRect().top +
                window.scrollY -
                Math.max(0, capsuleBottom) -
                10;

            window.scrollTo({
                top: Math.max(0, landing),
                behavior: reduced
                    ? "auto"
                    : "smooth",
            });
        }

        function syncStickyOffsets() {

            const navbar =
                document.querySelector(
                    ".navbar"
                );

            if (navbar) {

                const height =
                    navbar.getBoundingClientRect()
                        .height;

                if (height > 0) {

                    document.documentElement.style
                        .setProperty(
                            "--navbar-offset",
                            Math.round(height) + "px"
                        );
                }
            }

            if (subnav) {

                const height =
                    subnav.getBoundingClientRect()
                        .height;

                if (height > 0) {

                    document.documentElement.style
                        .setProperty(
                            "--subnav-offset",
                            Math.round(height) + "px"
                        );
                }
            }
        }

        window.addEventListener(
            "resize",
            function () {

                window.clearTimeout(
                    syncStickyOffsets.timer
                );

                syncStickyOffsets.timer =
                    window.setTimeout(
                        syncStickyOffsets,
                        120
                    );
            }
        );

        window.addEventListener(
            "scroll",
            function () {

                window.clearTimeout(
                    syncStickyOffsets.scrollTimer
                );

                syncStickyOffsets.scrollTimer =
                    window.setTimeout(
                        syncStickyOffsets,
                        80
                    );
            },
            { passive: true }
        );

        function setSubnavTabEnabled(
            tab,
            enabled
        ) {

            if (enabled) {
                tab.removeAttribute(
                    "disabled"
                );
                tab.removeAttribute(
                    "aria-disabled"
                );
                tab.removeAttribute(
                    "tabindex"
                );
            } else {
                /* A tab whose section is not in this report stays on
                   screen so the rail does not lose an item: it is
                   dimmed, out of the tab order and announced as
                   unavailable. */
                tab.setAttribute(
                    "disabled",
                    "disabled"
                );
                tab.setAttribute(
                    "aria-disabled",
                    "true"
                );
                tab.setAttribute(
                    "tabindex",
                    "-1"
                );
            }
        }

        function getVisibleAnalysisContainer() {

            if (
                savedAnalysisSection &&
                savedResultsContent &&
                !savedAnalysisSection.classList.contains(
                    "hidden"
                )
            ) {
                return savedResultsContent;
            }

            if (
                resultsSection &&
                resultsContent &&
                !resultsSection.classList.contains(
                    "hidden"
                )
            ) {
                return resultsContent;
            }

            return null;
        }

        function findSubnavTarget(targetSelector) {

            const container =
                getVisibleAnalysisContainer();

            if (!container) {
                return null;
            }

            return container.querySelector(
                targetSelector
            );
        }

        function syncSubnavState() {

            const container =
                getVisibleAnalysisContainer();

            // Sections such as AI advice, project analysis and
            // resources are optional, so each tab is resolved and
            // enabled on its own instead of gating the whole bar.

            const resolvedTargets =
                subnavTabs.map(
                    function (tab) {

                        return Boolean(
                            findSubnavTarget(
                                tab.dataset.target
                            )
                        );

                    }
                );

            subnavTabs.forEach(
                function (tab, index) {

                    setSubnavTabEnabled(
                        tab,
                        resolvedTargets[index]
                    );

                }
            );

            const allUnavailable =
                resolvedTargets.every(
                    function (resolved) {
                        return !resolved;
                    }
                );

            /* Nothing in this view can be jumped to: the saved-analysis
               view holds no report. The rail stays and all six items dim,
               and none of them reads as selected. The tab that was active
               on the report is remembered and restored when a report is
               back on screen. */
            if (subnav && allUnavailable) {
                const activeIndex = subnavTabs.findIndex(
                    function (tab) {
                        return tab.classList.contains("active");
                    }
                );

                if (activeIndex > -1) {
                    subnav.dataset.lastActiveTab =
                        String(activeIndex);
                    subnavTabs[activeIndex].classList.remove(
                        "active"
                    );
                    subnavTabs[activeIndex].setAttribute(
                        "aria-selected",
                        "false"
                    );
                }
            } else if (
                subnav &&
                !subnavTabs.some(
                    function (tab) {
                        return tab.classList.contains("active");
                    }
                )
            ) {
                const restoreIndex = Number(
                    subnav.dataset.lastActiveTab || "0"
                );
                const restore =
                    subnavTabs[restoreIndex] || subnavTabs[0];

                if (restore) {
                    restore.classList.add("active");
                    restore.setAttribute(
                        "aria-selected",
                        "true"
                    );
                }
            }

            const isAnalyzing =
                loadingSection &&
                !loadingSection.classList.contains(
                    "hidden"
                );

            /* The rail is the results navigation, so it belongs on
               screen whenever a report is on screen. A tab whose section
               is missing is disabled rather than taking the whole rail
               away - that is what hid it on the saved-analysis view. */
            /* The rail belongs to a view that shows a report: the
               current results or one saved analysis. The previous
               analyses list is a list, not a report - none of the six
               sections it navigates exist there, so every tab is
               disabled and the rail only indented the column away from
               the other workspaces. It stays hidden on that view. */
            const anyReportOnScreen = [
                resultsSection,
                savedAnalysisSection
            ].some(
                function (section) {
                    return (
                        section &&
                        !section.classList.contains(
                            "hidden"
                        )
                    );
                }
            );

            const hasNavigableSections =
                !isAnalyzing &&
                anyReportOnScreen;

            if (subnav) {
                subnav.classList.toggle(
                    "hidden",
                    !hasNavigableSections
                );
                // Measure the compact bar as soon as it is revealed,
                // before the report or a section is scrolled into view.
                if (hasNavigableSections) {
                    syncStickyOffsets();
                }
            }
        }

        function activateSubnavTab(tab) {

            if (
                !tab ||
                tab.hasAttribute("disabled")
            ) {
                return;
            }

            subnavTabs.forEach(
                function (other) {

                    const isActive =
                        other === tab;

                    other.classList.toggle(
                        "active",
                        isActive
                    );

                    other.setAttribute(
                        "aria-selected",
                        isActive
                            ? "true"
                            : "false"
                    );
                }
            );

            const target =
                findSubnavTarget(
                    tab.dataset.target
                );

            if (!target) {
                return;
            }

            const reduced =
                window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches;

            target.scrollIntoView({
                behavior: reduced
                    ? "auto"
                    : "smooth",
                block: "start",
            });
        }

        primaryNavButtons.forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        setActiveWorkspace(
                            button.dataset.view
                        );

                        scrollToWorkspace(
                            button.dataset.view
                        );
                    }
                );
            }
        );

        subnavTabs.forEach(
            function (tab) {

                tab.addEventListener(
                    "click",
                    function () {

                        activateSubnavTab(tab);
                    }
                );
            }
        );

        if (brandLink) {

            brandLink.addEventListener(
                "click",
                function () {

                    setActiveWorkspace(
                        "analyze"
                    );
                }
            );
        }

        syncSubnavState();

        syncStickyOffsets();

        // =================================================
        // PROFILE DROPDOWN
        // =================================================

        const profileTrigger =
            document.getElementById("profile-trigger");
        const profileMenu =
            document.getElementById("profile-menu");
        const profileName =
            document.getElementById("profile-name");
        const menuUserName =
            document.getElementById("menu-user-name");
        const menuUserEmail =
            document.getElementById("menu-user-email");
        const menuProfileAvatar =
            document.querySelector(".profile-menu-avatar");
        const profileAvatar =
            document.querySelector(".profile-avatar");

        const menuProfile =
            document.getElementById("menu-profile");
        const menuResumes =
            document.getElementById("menu-resumes");
        const menuAnalyses =
            document.getElementById("menu-analyses");
        const menuSettings =
            document.getElementById("menu-settings");
        const menuSignout =
            document.getElementById("menu-signout");

        function resolveUserIdentity(user) {
            if (!user) {
                return "";
            }

            const metadata =
                user.user_metadata &&
                typeof user.user_metadata === "object"
                    ? user.user_metadata
                    : {};

            const fullName =
                metadata.full_name ||
                metadata.name ||
                metadata.user_name;

            if (
                typeof fullName === "string" &&
                fullName.trim()
            ) {
                return fullName.trim();
            }

            if (
                typeof user.email === "string" &&
                user.email.trim()
            ) {
                return user.email.trim();
            }

            return "";
        }

        async function loadProfileForUI(accessToken) {

            try {

                const response =
                    await fetch(
                        `${API_BASE_URL}/auth/profile`,
                        {
                            headers: {
                                Authorization:
                                    `Bearer ${accessToken}`
                            }
                        }
                    );

                if (!response.ok) {
                    return null;
                }

                const data =
                    await response.json();

                return data && data.profile
                    ? data.profile
                    : null;

            } catch (_) {
                return null;
            }

        }

        function resolveProfileName(user, profile) {

            if (
                profile &&
                typeof profile.full_name === "string" &&
                profile.full_name.trim()
            ) {
                return profile.full_name.trim();
            }

            return resolveUserIdentity(user);

        }

        // Only absolute http(s) image URLs are rendered. Anything else
        // falls back to initials, so a stored value can never become a
        // javascript: or data: source.
        function safeAvatarUrl(value) {

            if (
                typeof value !== "string"
            ) {
                return "";
            }

            const trimmed = value.trim();

            if (
                !trimmed.startsWith("http://")
                && !trimmed.startsWith("https://")
            ) {
                return "";
            }

            try {
                new URL(trimmed);
            } catch (_) {
                return "";
            }

            return trimmed;

        }

        function getInitials(name) {
            if (!name) return "?";
            const parts = name.trim().split(/\s+/);
            if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
            return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
        }

        function setAvatar(element, user) {
            if (!element) return;
            const metadata = user.user_metadata || {};
            const avatarUrl = safeAvatarUrl(metadata.avatar_url);
            if (avatarUrl) {
                element.style.backgroundImage = `url("${avatarUrl}")`;
                element.textContent = "";
            } else {
                const name = resolveUserIdentity(user) || user.email || "";
                element.textContent = getInitials(name);
                element.style.backgroundImage = "none";
            }
        }

        function updateProfileUI(user, profile) {
            const name = resolveProfileName(user, profile);
            const email = user.email || "";

            document.body.classList.remove("cg-signed-out");

            if (profileName) {
                profileName.textContent = name || email;
            }
            if (menuUserName) {
                menuUserName.textContent = name || email;
            }
            if (menuUserEmail) {
                menuUserEmail.textContent = email;
            }
            setAvatar(profileAvatar, user);
            setAvatar(menuProfileAvatar, user);

            // Both the navbar trigger and the opened dropdown header
            // show a single initial. It must come from the same resolved
            // display name as the trigger text (the stored
            // profile.full_name), so "PRIYANSHU SHARMA" renders as [P]
            // in both places rather than the email-derived initial.
            const resolvedAvatarName =
                resolveProfileName(user, profile) ||
                user.email || "";
            const avatarInitial =
                resolvedAvatarName.trim()
                    ? resolvedAvatarName.trim().charAt(0).toUpperCase()
                    : "?";

            if (profileAvatar && profileAvatar.textContent) {
                profileAvatar.textContent = avatarInitial;
            }
            if (menuProfileAvatar && menuProfileAvatar.textContent) {
                menuProfileAvatar.textContent = avatarInitial;
            }
        }

        function clearProfileUI() {
            if (profileName) profileName.textContent = "";
            if (menuUserName) menuUserName.textContent = "";
            if (menuUserEmail) menuUserEmail.textContent = "";
            if (profileAvatar) {
                profileAvatar.textContent = "";
                profileAvatar.style.backgroundImage = "none";
            }
            if (menuProfileAvatar) {
                menuProfileAvatar.textContent = "";
                menuProfileAvatar.style.backgroundImage = "none";
            }
        }

        function toggleProfileMenu(forceClose) {
            if (!profileMenu || !profileTrigger) return;

            const isOpen = !profileMenu.classList.contains("hidden");

            if (forceClose || isOpen) {
                profileMenu.classList.add("hidden");
                profileTrigger.setAttribute("aria-expanded", "false");
            } else {
                profileMenu.classList.remove("hidden");
                profileTrigger.setAttribute("aria-expanded", "true");
            }
        }

        function closeProfileMenu() {
            toggleProfileMenu(true);
        }

        function setupSignedOutTrigger() {

            document.body.classList.add("cg-signed-out");

            // The account icon is the only route to the sign-in page,
            // so it stays visible when there is no session and simply
            // navigates instead of opening the menu. Hiding it would
            // remove the way back into the product.

            clearProfileUI();

            profileMenu.classList.add("hidden");

            if (profileAvatar) {
                profileAvatar.textContent = "?";
            }

            profileTrigger.setAttribute(
                "aria-label",
                "Log in"
            );

            profileTrigger.setAttribute(
                "aria-expanded",
                "false"
            );

            profileTrigger.addEventListener(
                "click",
                function () {
                    window.location.replace(
                        "login.html"
                    );
                }
            );

        }

        async function setupProfileDropdown() {

            if (!profileTrigger || !profileMenu) return;

            const { data, error } =
                await careerGapSupabase.auth.getSession();

            if (error || !data.session) {

                setupSignedOutTrigger();

                return;

            }

            updateProfileUI(data.session.user);
            profileTrigger.style.display = "flex";

            const accessToken =
                data.session.access_token || "";

            if (accessToken) {
                const profile =
                    await loadProfileForUI(
                        accessToken
                    );
                updateProfileUI(
                    data.session.user,
                    profile
                );
            }

            profileTrigger.addEventListener("click", function (e) {
                e.stopPropagation();
                toggleProfileMenu();
            });

            document.addEventListener("click", function (e) {
                if (
                    profileMenu &&
                    !profileMenu.contains(e.target) &&
                    !profileTrigger.contains(e.target)
                ) {
                    closeProfileMenu();
                }
            });

            document.addEventListener("keydown", function (e) {
                if (e.key === "Escape") {
                    closeProfileMenu();
                }
            });

            if (menuProfile) {
                menuProfile.addEventListener("click", function () {
                    closeProfileMenu();
                    window.location.href = "profile.html";
                });
            }

            if (menuResumes) {
                menuResumes.addEventListener("click", function () {
                    closeProfileMenu();
                    const btn = document.getElementById("nav-resume-builder");
                    if (btn) btn.click();
                });
            }

            if (menuAnalyses) {
                menuAnalyses.addEventListener("click", function () {
                    closeProfileMenu();
                    const btn = document.getElementById("nav-saved-analyses");
                    if (btn) btn.click();
                });
            }

            if (menuSettings) {
                menuSettings.addEventListener("click", function () {
                    closeProfileMenu();
                    window.location.href = "settings.html";
                });
            }

            if (menuSignout) {
                menuSignout.addEventListener("click", async function () {
                    closeProfileMenu();
                    menuSignout.disabled = true;
                    menuSignout.textContent = "Signing out...";

                    const result = await careerGapSignOut();

                    if (!result.ok) {
                        alert("Unable to sign out. Please try again.");
                        menuSignout.disabled = false;
                        menuSignout.innerHTML = `
                            <svg class="menu-icon" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
                                <polyline points="16 17 21 12 16 7" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
                                <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                            Sign out
                        `;
                        return;
                    }
                });
            }
        }

        setupProfileDropdown();

        // =================================================
        // API CONFIGURATION
        // =================================================

        // Read API base URL from meta tag (local dev override only),
        // otherwise auto-detect: localhost/127.0.0.1 -> local backend,
        // file: protocol -> local backend, otherwise production. The
        // override is scoped to localhost so a local URL in the meta
        // tag can never be used by the deployed frontend.
        const metaApiUrl = document.querySelector('meta[name="api-base-url"]');
        const configuredApiUrl = metaApiUrl ? metaApiUrl.getAttribute("content").trim() : "";
        const isLocalhost =
            window.location.protocol === "file:" ||
            window.location.hostname === "localhost" ||
            window.location.hostname === "127.0.0.1";

        const API_BASE_URL = configuredApiUrl && isLocalhost
            ? configuredApiUrl
            : isLocalhost
            ? "http://127.0.0.1:8000"
            : "https://careergap.onrender.com";

        async function getAccessToken(
            redirectIfMissing = true
        ) {

            const { data, error } =
                await careerGapSupabase.auth.getSession();

            if (error || !data.session) {

                if (redirectIfMissing) {

                    window.location.replace(
                        "login.html"
                    );

                }

                return null;
            }

            return data.session.access_token;
        }

        // =================================================
        // HISTORY
        // =================================================

        async function loadAnalysisHistory() {

            if (!analysisHistoryList) {
                return;
            }

            const accessToken =
                await getAccessToken(false);

            if (!accessToken) {

                // Signed out is not an empty history: show the only action
                // that can help, and drop any cached rows so a previous
                // session's analyses cannot linger in the DOM.
                analysisHistoryData = [];

                analysisHistoryList.innerHTML = `
                    <div class="empty-state">
                        <p>Sign in to see your saved analyses.</p>
                        <a class="resume-action-btn primary" href="login.html">Sign in</a>
                    </div>
                `;

                return;
            }

            // The list keeps its layout while loading; the skeleton only
            // appears if the request is still open after 400ms.
            if (typeof analysisHistoryList.cgBeginLoad === "function") {
                analysisHistoryList.cgBeginLoad();
            }

            try {

                const response =
                    await fetch(
                        `${API_BASE_URL}/analyses`,
                        {
                            headers: {
                                Authorization:
                                    `Bearer ${accessToken}`
                            }
                        }
                    );

                if (!response.ok) {

                    throw new Error(
                        "Unable to load analysis history."
                    );
                }

                const analyses =
                    await response.json();

                analysisHistoryData =
                    Array.isArray(analyses)
                        ? analyses
                        : [];

                if (!analysisHistoryData.length) {

                    analysisHistoryList.innerHTML = `
                        <div class="empty-state">
                            No previous analyses yet.
                        </div>
                    `;

                    return;
                }

analysisHistoryList.innerHTML =
                    analysisHistoryData
                        .map(
                            function (item, index) {

                                const analysis =
                                    item.analysis || {};

                                const score =
                                    Number(
                                        analysis.score || 0
                                    );

                                const createdDate =
                                    new Date(
                                        item.created_at
                                    ).toLocaleDateString(
                                        undefined,
                                        {
                                            day: "numeric",
                                            month: "short",
                                            year: "numeric"
                                        }
                                    );

                                // Extract role/title from job description (first non-empty line)
                                const rawJobDesc = item.job_description || "";
                                const firstLine = rawJobDesc
                                    .split("\n")
                                    .find(line => line.trim().length > 0) || "";
                                const roleTitle = firstLine
                                    .replace(/^[#\s]+/, "") // Remove markdown headings
                                    .replace(/^[\-*\s]+/, "") // Remove list markers
                                    .trim()
                                    .slice(0, 80); // Cap length

                                // Create a clean preview (2-3 lines) - strip markdown, limit length
                                const cleanDesc = rawJobDesc
                                    .replace(/^[#\s]+/gm, "") // Remove markdown headings
                                    .replace(/^[\-*\s]+/gm, "") // Remove list markers
                                    .replace(/\s+/g, " ") // Normalize whitespace
                                    .trim()
                                    .slice(0, 300); // Limit preview length

                                return `
                                    <article
                                        class="analysis-history-item"
                                    >

                                        <div class="analysis-history-content">
                                            <h3 class="analysis-history-title">
                                                ${escapeHTML(roleTitle) || "Career Analysis"}
                                            </h3>

                                            <p class="analysis-history-preview">
                                                ${escapeHTML(cleanDesc)}
                                            </p>

                                            <span class="analysis-history-date">
                                                ${createdDate}
                                            </span>
                                        </div>

                                        <div class="analysis-history-side">
                                            <strong class="analysis-history-score">
                                                ${score.toFixed(1)}%
                                            </strong>

                                            <div
                                                class="analysis-history-actions"
                                            >

                                                <button
                                                    type="button"
                                                    class="history-view-button"
                                                    data-history-index="${index}"
                                                >
                                                    View Analysis
                                                </button>

                                                <button
                                                    type="button"
                                                    class="history-delete-button"
                                                    data-history-index="${index}"
                                                    data-analysis-id="${escapeHTML(
                                                        String(
                                                            item.id || ""
                                                        )
                                                    )}"
                                                    aria-label="Delete analysis"
                                                    title="Delete analysis"
                                                >
                                                    ×
                                                </button>

                                            </div>
                                        </div>

                                    </article>
                                `;
                            }
                        )
                        .join("");

            } catch (error) {

                console.error(
                    "Analysis history error:",
                    error
                );

                analysisHistoryList.innerHTML = `
                    <div class="empty-state">
                        Unable to load previous analyses.
                    </div>
                `;
            }
        }

        // =================================================
        // AUTO-GROW TEXTAREAS
        // =================================================

        const TEXTAREA_MAX_HEIGHT = 360;

        function autoGrowTextarea(textarea) {

            if (!textarea) {
                return;
            }

            textarea.style.height = "auto";

            const newHeight =
                Math.min(
                    textarea.scrollHeight,
                    TEXTAREA_MAX_HEIGHT
                );

            textarea.style.height =
                `${newHeight}px`;

            textarea.style.overflowY =
                textarea.scrollHeight >
                TEXTAREA_MAX_HEIGHT
                    ? "auto"
                    : "hidden";
        }

        function setupAutoGrow(textarea) {

            if (!textarea) {
                return;
            }

            autoGrowTextarea(textarea);

            textarea.addEventListener(
                "input",
                function () {
                    autoGrowTextarea(textarea);
                }
            );
        }

        setupAutoGrow(resumeInput);

        setupAutoGrow(
            jobDescriptionInput
        );

        projectsContainer
            .querySelectorAll(
                ".project-description"
            )
            .forEach(setupAutoGrow);

        projectsContainer.addEventListener(
            "input",
            function (event) {

                if (
                    event.target.matches(
                        ".project-description"
                    )
                ) {
                    autoGrowTextarea(
                        event.target
                    );
                }
            }
        );

        // =================================================
        // FILE UPLOAD
        // =================================================

        function setUploadStatus(
            statusElement,
            message,
            type = ""
        ) {

            if (!statusElement) {
                return;
            }

            statusElement.textContent =
                message;

            statusElement.className =
                `upload-status ${type}`.trim();
        }

        function setUploadButtonState(
            button,
            uploading
        ) {

            if (!button) {
                return;
            }

            button.disabled =
                uploading;

            button.classList.toggle(
                "uploading",
                uploading
            );
        }

        async function uploadFile(
            file,
            textarea,
            statusElement,
            uploadButton
        ) {

            if (!file) {
                return;
            }

            setUploadButtonState(
                uploadButton,
                true
            );

            setUploadStatus(
                statusElement,
                "Reading your file..."
            );

            const formData =
                new FormData();

            formData.append(
                "file",
                file
            );

            try {

                const accessToken =
                    await getAccessToken();

                if (!accessToken) {
                    return;
                }

                const response =
                    await fetch(
                        `${API_BASE_URL}/upload`,
                        {
                            method: "POST",
                            headers: {
                                Authorization:
                                    `Bearer ${accessToken}`
                            },
                            body: formData
                        }
                    );

                let responseData = null;

                try {

                    responseData =
                        await response.json();

                } catch (_) {

                    responseData = null;

                }

                if (!response.ok) {

                    const errorMessage =
                        responseData?.detail ||
                        "Unable to process this file.";

                    throw new Error(
                        errorMessage
                    );
                }

                const extractedText =
                    responseData?.text || "";

                if (!extractedText.trim()) {

                    throw new Error(
                        "No readable text was found in this file."
                    );
                }

                textarea.value =
                    extractedText.trim();

                autoGrowTextarea(
                    textarea
                );

                setUploadStatus(
                    statusElement,
                    `${file.name} loaded successfully.`,
                    "success"
                );

            } catch (error) {

                console.error(
                    "File upload error:",
                    error
                );

                setUploadStatus(
                    statusElement,
                    describeRequestError(
                        error,
                        "Unable to process this file."
                    ),
                    "error"
                );

            } finally {

                setUploadButtonState(
                    uploadButton,
                    false
                );
            }
        }

        function setupFileUpload(
            fileInput,
            uploadButton,
            textarea,
            statusElement
        ) {

            if (
                !fileInput ||
                !uploadButton ||
                !textarea
            ) {
                return;
            }

            uploadButton.addEventListener(
                "click",
                function () {

                    if (
                        !uploadButton.disabled
                    ) {
                        fileInput.click();
                    }
                }
            );

            fileInput.addEventListener(
                "change",
                async function () {

                    const file =
                        fileInput.files?.[0];

                    if (!file) {
                        return;
                    }

                    await uploadFile(
                        file,
                        textarea,
                        statusElement,
                        uploadButton
                    );

                    fileInput.value = "";

                }
            );
        }

        setupFileUpload(
            resumeFileInput,
            resumeUploadButton,
            resumeInput,
            resumeUploadStatus
        );

        setupFileUpload(
            jobDescriptionFileInput,
            jobDescriptionUploadButton,
            jobDescriptionInput,
            jobDescriptionUploadStatus
        );

        // =================================================
        // ADD PROJECT
        // =================================================

        addProjectButton.addEventListener(
            "click",
            function () {

                const project =
                    document.createElement("div");

                project.className =
                    "project-input";

                project.innerHTML = `
                    <div class="project-input-header">

                        <span class="project-input-label">
                            Additional Project
                        </span>

                        <button
                            type="button"
                            class="remove-project-button"
                            aria-label="Remove this project"
                        >
                            &times; Remove
                        </button>

                    </div>

                    <input
                        type="text"
                        class="project-name"
                        aria-label="Project name"
                        placeholder="Project name"
                    >

                    <textarea
                        class="project-description"
                        aria-label="Project description"
                        placeholder="What did you build? Mention technologies, features or problems you solved..."
                    ></textarea>
                `;

                project
                    .querySelector(
                        ".remove-project-button"
                    )
                    .addEventListener(
                        "click",
                        function () {
                            project.remove();
                        }
                    );

                projectsContainer.appendChild(
                    project
                );

                setupAutoGrow(
                    project.querySelector(
                        ".project-description"
                    )
                );
            }
        );

        // =================================================
        // COLLECT PROJECTS
        // =================================================

        function collectProjects() {

            const projectInputs =
                document.querySelectorAll(
                    ".project-input"
                );

            const projects = [];

            projectInputs.forEach(
                function (project) {

                    const name =
                        project
                            .querySelector(
                                ".project-name"
                            )
                            .value
                            .trim();

                    const description =
                        project
                            .querySelector(
                                ".project-description"
                            )
                            .value
                            .trim();

                    // A row nobody typed into is not a project. The
                    // page opens with one empty row, so without this
                    // the API saw a project with an empty name.
                    if (!name && !description) {
                        return;
                    }

                    projects.push({
                        name: name,
                        description: description
                    });
                }
            );

            return projects;
        }

        // =================================================
        // COLLECT INPUT
        // =================================================

        function collectCareerGapData() {

            return {
                resume:
                    resumeInput.value.trim(),

                job_description:
                    jobDescriptionInput.value.trim(),

                projects:
                    collectProjects()
            }
        }

        // =================================================
        // API — ANALYSIS
        // =================================================

        async function analyzeCareerGap(
            careerGapData
        ) {

            const accessToken =
                await getAccessToken();

            if (!accessToken) {
                return;
            }

            const response =
                await fetch(
                    `${API_BASE_URL}/analyze`,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json",

                            Authorization:
                                `Bearer ${accessToken}`
                        },

                        body:
                            JSON.stringify(
                                careerGapData
                            )
                    }
                );

            if (!response.ok) {

                let errorMessage =
                    "CareerGap analysis failed.";

                try {

                    const error =
                        await response.json();

                    errorMessage =
                        error.detail ||
                        errorMessage;

                } catch (_) {}

                throw new Error(
                    errorMessage
                );
            }

            const result =
                await response.json();

            const keywords =
                await fetchAtsKeywords(
                    careerGapData
                );

            if (keywords) {
                result.ats_keywords =
                    keywords;
            }

            return result;
        }

        // =================================================
        // API — ATS KEYWORDS
        // =================================================

        async function fetchAtsKeywords(
            careerGapData
        ) {

            const accessToken =
                await getAccessToken(
                    false
                );

            if (!accessToken) {
                return null;
            }

            try {

                const response =
                    await fetch(
                        `${API_BASE_URL}/ats/keywords`,
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json",

                                Authorization:
                                    `Bearer ${accessToken}`
                            },

                            body:
                                JSON.stringify(
                                    careerGapData
                                )
                        }
                    );

                if (!response.ok) {
                    return null;
                }

                const data =
                    await response.json();

                return Array.isArray(
                    data.keywords
                )
                    ? data.keywords
                    : null;

            } catch (_) {
                return null;
            }
        }

        // =================================================
        // HTML ESCAPING
        // =================================================

        function escapeHTML(value) {

            if (
                value === null ||
                value === undefined
            ) {
                return "";
            }

            return String(value)
                .replaceAll(
                    "&",
                    "&amp;"
                )
                .replaceAll(
                    "<",
                    "&lt;"
                )
                .replaceAll(
                    ">",
                    "&gt;"
                )
                .replaceAll(
                    '"',
                    "&quot;"
                )
                .replaceAll(
                    "'",
                    "&#039;"
                );
        }

        // An aborted request's raw message ("signal is aborted without
        // reason") is browser jargon. When our own timeout abort reaches
        // the UI, show something actionable instead. During a cold start
        // on Render's free tier the first request can outlive the timeout
        // while the server is still waking.
        function describeRequestError(error, fallback) {
            const message = error && error.message ? String(error.message) : "";
            if (
                (error && error.name === "AbortError") ||
                /signal is aborted/i.test(message)
            ) {
                return "The request took too long. The server may still be waking up - please try again.";
            }
            return message || fallback || "Something went wrong. Please try again.";
        }

        function safeUrl(rawUrl) {
            if (!rawUrl || typeof rawUrl !== "string") {
                return "#";
            }
            const trimmed = rawUrl.trim();
            try {
                const parsed = new URL(trimmed);
                if (
                    parsed.protocol === "http:" ||
                    parsed.protocol === "https:"
                ) {
                    return parsed.href;
                }
            } catch (_) {}
            return "#";
        }

        // =================================================
        // SCORE MESSAGE
        // =================================================

        function getScoreMessage(score) {

            if (score >= 80) {

                return {
                    title:
                        "You're in a strong position.",

                    text:
                        "Your foundation aligns well with the target role. Focus on strengthening the remaining gaps."
                };
            }

            if (score >= 60) {

                return {
                    title:
                        "You're building solid ground.",

                    text:
                        "You already have a meaningful foundation. Focus on the missing skills that matter most."
                };
            }

            if (score >= 40) {

                return {
                    title:
                        "You're finding your direction.",

                    text:
                        "There is a foundation to build on. Use the missing skills as your next learning path."
                };
            }

            return {
                title:
                    "You're on your way.",

                text:
                    "Start with the most important missing skills and strengthen the projects you already have."
            };
        }


        // =================================================
        // SCORE RING
        // =================================================

        function createScoreCard(
            result
        ) {

            // job_skills is the list of skills the backend
            // recognized in the job description. An empty list
            // means nothing was recognized, not that the
            // candidate matches 0% of the role. A 0% ring and an
            // encouraging score message would both be misleading,
            // so an explicit "score unavailable" state is shown
            // instead.
            const jobSkills =
                Array.isArray(
                    result.job_skills
                )
                    ? result.job_skills
                    : null;

            // A result with no numeric score at all is the other
            // way to reach a 0% ring that means nothing. That used
            // to fall through, because Number(undefined || 0) is 0,
            // and the dashboard claimed "0.0% Skill Match" for a
            // row that had no score recorded. Missing is not zero:
            // a real 0 is a number and still renders its ring.
            const hasScore =
                typeof result.score === "number" &&
                Number.isFinite(result.score);

            const noSkillsRecognized =
                jobSkills !== null &&
                jobSkills.length === 0;

            if (
                noSkillsRecognized ||
                !hasScore
            ) {

                const copy = noSkillsRecognized
                    ? `No skills were recognized in this job
                       description, so there is no score to show.
                       Add the skills the role calls for, then
                       analyze again.`
                    : `No score is recorded for this analysis.
                       Analyze again to get one.`;

                return `
                <article
                    class="dashboard-card score-card score-card--unavailable"
                >

                    <div class="score-copy">

                        <h3>
                            Score unavailable
                        </h3>

                        <p>
                            ${copy}
                        </p>

                    </div>

                </article>
            `;
            }

            const score =
                Number(result.score);

            const radius = 76;

            const circumference =
                2 * Math.PI * radius;

            const offset =
                circumference -
                (score / 100) *
                circumference;

            const message =
                getScoreMessage(score);

            return `
                <article
                    class="dashboard-card score-card"
                >

                    <div class="score-ring">

                        <svg viewBox="0 0 180 180">

                            <circle
                                class="score-ring-track"
                                cx="90"
                                cy="90"
                                r="${radius}"
                            ></circle>

                            <circle
                                class="score-ring-progress"
                                cx="90"
                                cy="90"
                                r="${radius}"
                                stroke-dasharray="${circumference}"
                                stroke-dashoffset="${offset}"
                            ></circle>

                        </svg>

                        <div class="score-ring-content">

                            <span class="score-number">
                                ${score.toFixed(1)}%
                            </span>

                            <span class="score-label">
                                Skill Match
                            </span>

                        </div>

                    </div>

                    <div class="score-copy">

                        <h3>
                            ${escapeHTML(
                                message.title
                            )}
                        </h3>

                        <p>
                            ${escapeHTML(
                                message.text
                            )}
                        </p>

                    </div>

                </article>
            `;
        }

        // =================================================
        // ATS RESUME SCORECARD
        // =================================================

        function createAtsScoreCard(
            result
        ) {

            const scorecard =
                result.ats_scorecard;

            if (
                !scorecard ||
                typeof scorecard !== "object"
            ) {
                return "";
            }

            const score =
                Number(scorecard.score || 0);

            const label =
                String(scorecard.label || "Unknown");

            const breakdown =
                Array.isArray(scorecard.breakdown)
                    ? scorecard.breakdown
                    : [];

            const reasons =
                Array.isArray(scorecard.reasons)
                    ? scorecard.reasons
                    : [];

            const improvements =
                Array.isArray(scorecard.improvements)
                    ? scorecard.improvements
                    : [];

            const disclaimer =
                String(scorecard.disclaimer || "");

            // Score ring
            const radius = 68;
            const circumference = 2 * Math.PI * radius;
            const offset = circumference - (score / 100) * circumference;

            // Gauge color based on score
            let gaugeColor = "var(--ref-green-dark)";
            if (score < 60) gaugeColor = "var(--warning-amber)";
            if (score < 40) gaugeColor = "var(--error-red)";

            return `
                <article
                    id="ats-scorecard-section"
                    class="dashboard-card ats-score-card"
                >

                    <div class="card-title">

                        <span class="card-icon">
                            &#128270;
                        </span>

                        <div class="ats-title-group">
                            <h3>ATS Resume Score</h3>
                            <p class="ats-subtitle">Resume screening readiness</p>
                        </div>

                        <span class="ats-job-badge">Job-specific</span>

                    </div>

                    <div class="ats-score-row">

                        <div class="ats-gauge" style="--gauge-color: ${gaugeColor}; --score: ${score};">
                            <svg viewBox="0 0 160 160">
                                <circle
                                    class="ats-gauge-track"
                                    cx="80"
                                    cy="80"
                                    r="${72}"
                                ></circle>
                                <circle
                                    class="ats-gauge-progress"
                                    cx="80"
                                    cy="80"
                                    r="${72}"
                                    stroke-dasharray="${2 * Math.PI * 72}"
                                    stroke-dashoffset="${(2 * Math.PI * 72) - (score / 100) * (2 * Math.PI * 72)}"
                                ></circle>
                            </svg>
                            <div class="ats-gauge-center">
                                <span class="ats-score-number">${score}</span>
                                <span class="ats-score-denominator">/ 100</span>
                                <span class="ats-score-label">${escapeHTML(label)}</span>
                            </div>
                        </div>

                        <div class="ats-keyword-metric">
                            <span class="ats-metric-value">${result.ats_keywords?.length || 0}</span>
                            <span class="ats-metric-label">Job Keywords</span>
                            <p class="ats-metric-note">Extracted from job description</p>
                        </div>

                    </div>

                    ${reasons.length > 0 ? `
                        <div class="ats-weaknesses">
                            <h4>
                                <span class="ats-weakness-icon">&#9888;</span>
                                What is lowering your score?
                            </h4>
                            <ul class="ats-weakness-list">
                                ${reasons.map(r => `<li><strong>${escapeHTML(r.split(':')[0])}:</strong> ${escapeHTML(r.includes(':') ? r.split(':').slice(1).join(':').trim() : r)}</li>`).join('')}
                            </ul>
                        </div>
                    ` : ''}

                    ${improvements.length > 0 ? `
                        <div class="ats-improvements">
                            <h4>
                                <span class="ats-improve-icon">&#8680;</span>
                                Priority improvements
                            </h4>
                            <ol class="ats-improvement-list">
                                ${improvements.map((imp, i) => `<li><span class="improvement-number">${i + 1}</span>${escapeHTML(imp)}</li>`).join('')}
                            </ol>
                        </div>
                    ` : ''}

                    <details class="ats-breakdown">
                        <summary>How your score is calculated</summary>
                        <table class="ats-breakdown-table">
                            <thead>
                                <tr>
                                    <th>Dimension</th>
                                    <th>Points</th>
                                    <th>Max</th>
                                    <th>Description</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${breakdown.map(d => `
                                    <tr>
                                        <td><strong>${escapeHTML(d.dimension)}</strong></td>
                                        <td class="ats-points-awarded">${d.awarded}</td>
                                        <td class="ats-points-max">${d.max}</td>
                                        <td>${escapeHTML(d.description)}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                        <p class="ats-disclaimer">${escapeHTML(disclaimer)}</p>
                    </details>

                </article>
            `;
        }

        // =================================================
        // SKILL BREAKDOWN
        // =================================================

        // =================================================
        // ATS — JOB DESCRIPTION KEYWORDS
        // =================================================

        function createAtsKeywords(
            result
        ) {

            const keywords =
                Array.isArray(
                    result.ats_keywords
                )
                    ? result.ats_keywords
                    : [];

            if (keywords.length === 0) {
                return "";
            }

            const items =
                keywords
                    .map(
                        function (keyword) {

                            const importance =
                                String(
                                    keyword.importance ||
                                    "Mentioned"
                                );

                            const frequency =
                                Number(
                                    keyword.frequency
                                ) || 0;

                            const label =
                                importance
                                    .toLowerCase()
                                    .replace(
                                        /[^a-z]+/g,
                                        "-"
                                    );

                            return `
                                <li class="ats-keyword">

                                    <span class="ats-term">
                                        ${escapeHTML(
                                            keyword.term
                                        )}
                                    </span>

                                    <span class="ats-badge ats-badge--${label}">
                                        ${escapeHTML(
                                            importance
                                        )}
                                    </span>

                                    <span class="ats-frequency">
                                        ${escapeHTML(
                                            frequency
                                        )}x
                                    </span>

                                </li>
                            `;
                        }
                    )
                    .join("");

            return `
                <article
                    id="keywords-section"
                    class="dashboard-card ats-card"
                >

                    <div class="card-title">

                        <span class="card-icon">
                            &#9678;
                        </span>

                        Job Description Keywords

                    </div>

                    <p class="ats-note">
                        Keywords extracted from this job
                        description. This is not a score and
                        is not a comparison with your
                        resume.
                    </p>

                    <ul class="ats-list">
                        ${items}
                    </ul>

                </article>
            `;
        }

        function createSkillBreakdown(
            result
        ) {

            const matched =
                result.matched_skills || [];

            const missing =
                result.missing_skills || [];

            const skills = [
                ...matched,
                ...missing
            ];

            if (skills.length === 0) {

                return `
                    <article
                        id="skills-section"
                        class="dashboard-card skill-card"
                    >

                        <div class="card-title">

                            <span class="card-icon">
                                &#9678;
                            </span>

                            Skill Breakdown

                        </div>

                        <div class="empty-state">
                            No skills detected.
                        </div>

                    </article>
                `;
            }

            return `
                <article
                    id="skills-section"
                    class="dashboard-card skill-card"
                >

                    <div class="card-title">

                        <span class="card-icon">
                            &#9678;
                        </span>

                        Skill Breakdown

                    </div>

                    <div class="skill-list">

                        ${skills.map(
                            function (skill) {

                                const isMatched =
                                    matched.includes(
                                        skill
                                    );

                                return `
                                    <div
                                        class="skill-row"
                                    >

                                        <div
                                            class="skill-row-left"
                                        >

                                            <span
                                                class="skill-status ${
                                                    isMatched
                                                        ? "matched"
                                                        : "missing"
                                                }"
                                            >

                                                ${
                                                    isMatched
                                                        ? "&#10003;"
                                                        : "&bull;"
                                                }

                                            </span>

                                            <span>
                                                ${escapeHTML(
                                                    skill
                                                )}
                                            </span>

                                        </div>

                                    </div>
                                `;
                            }
                        ).join("")}

                    </div>

                </article>
            `;
        }

        // =================================================
        // ROLE INSIGHTS
        // =================================================

        function createRoleInsights(
            result
        ) {

            const jobSkills =
                result.job_skills || [];

            const missing =
                result.missing_skills || [];

            return `
                <article
                    class="dashboard-card role-card"
                >

                    <div class="card-title">

                        <span class="card-icon">
                            &#9678;
                        </span>

                        Role Insights

                    </div>

                    <div class="role-stat">

                        <div class="role-stat-label">
                            Target Role
                        </div>

                        <div class="role-stat-value">

                            ${escapeHTML(
                                inferRole(
                                    jobSkills
                                ) || "Not detected"
                            )}

                        </div>

                    </div>

                    <div class="role-stat">

                        <div class="role-stat-label">
                            Total Skills Found
                        </div>

                        <div class="role-stat-value">
                            ${jobSkills.length}
                        </div>

                    </div>

                    <div class="role-stat">

                        <div class="role-stat-label">
                            Skills Missing
                        </div>

                        <div class="role-stat-value">
                            ${missing.length}
                        </div>

                    </div>

                </article>
            `;
        }

        // =================================================
        // INFER ROLE
        // =================================================

        function inferRole(
            jobSkills
        ) {

            const skills =
                jobSkills.map(
                    skill =>
                        skill.toLowerCase()
                );

            if (
                skills.includes(
                    "fastapi"
                ) ||
                skills.includes(
                    "django"
                ) ||
                skills.includes(
                    "flask"
                )
            ) {
                return "Backend Developer";
            }

            if (
                skills.includes(
                    "react"
                ) ||
                skills.includes(
                    "html"
                ) ||
                skills.includes(
                    "css"
                )
            ) {
                return "Frontend Developer";
            }

            if (
                skills.includes(
                    "machine learning"
                ) ||
                skills.includes(
                    "scikit-learn"
                ) ||
                skills.includes(
                    "pandas"
                )
            ) {
                return "Data / ML Role";
            }

            // No signal to infer from: return nothing. This used to
            // return the label's own words, so the card rendered
            // "Target Role" as the value under a "Target Role" label.
            return "";
        }

        // =================================================
        // PROJECT ANALYSIS
        // =================================================

        function createProjectAnalysis(
            result
        ) {

            const analyses =
                result.project_analysis || [];

            const recommendations =
                result.project_recommendations || [];

            if (!analyses.length) {

                return `
                    <div class="empty-state">
                        No project analysis available.
                    </div>
                `;
            }

            return `
                <section
                    id="projects-section"
                    class="dashboard-section project-analysis-section"
                >

                    <div
                        class="dashboard-section-header"
                    >

                        <div>

                            <div class="card-title">

                                <span class="card-icon">
                                    &loz;
                                </span>

                                Your Projects Analysis

                            </div>

                        </div>

                        <span class="section-action">
                            How to improve?
                        </span>

                    </div>

                    <div
                        class="project-results-grid"
                    >

                        ${analyses.map(
                            function (project) {

                                const projectRecommendations =
                                    recommendations.filter(
                                        recommendation =>
                                            recommendation.project ===
                                            project.name
                                    );

                                return `
                                    <article
                                        class="project-result-card"
                                    >

                                        <h4>
                                            ${escapeHTML(
                                                project.name
                                            )}
                                        </h4>

                                        <div
                                            class="project-skills"
                                        >

                                            ${
                                                (
                                                    project.skills ||
                                                    []
                                                )
                                                    .map(
                                                        skill => `
                                                            <span
                                                                class="skill-pill"
                                                            >
                                                                ${escapeHTML(
                                                                    skill
                                                                )}
                                                            </span>
                                                        `
                                                    )
                                                    .join("")
                                            }

                                        </div>

                                        <div
                                            class="project-upgrades"
                                        >

                                            ${
                                                projectRecommendations.length
                                                    ? projectRecommendations
                                                        .map(
                                                            createUpgradeItem
                                                        )
                                                        .join("")

                                                    : `
                                                        <div
                                                            class="upgrade-item"
                                                        >

                                                            <strong>
                                                                &#10003;
                                                                No upgrade needed
                                                            </strong>

                                                            <p>
                                                                This project does not currently
                                                                need a forced skill addition.
                                                            </p>

                                                        </div>
                                                    `
                                            }

                                        </div>

                                    </article>
                                `;
                            }
                        ).join("")}

                    </div>

                </section>
            `;
        }

        // =================================================
        // PROJECT RECOMMENDATION
        // =================================================

        function createUpgradeItem(
            recommendation
        ) {

            const compatibility =
                recommendation.compatibility ||
                "UNKNOWN";

            let compatibilityClass =
                "unknown";

            if (
                compatibility ===
                "HIGH"
            ) {
                compatibilityClass =
                    "high";
            }

            if (
                compatibility ===
                "ALREADY DEMONSTRATED"
            ) {
                compatibilityClass =
                    "already";
            }

            const upgrade =
                recommendation.upgrade;

            return `
                <div
                    class="upgrade-item"
                >

                    <div
                        class="upgrade-item-header"
                    >

                        <strong>
                            ${escapeHTML(
                                recommendation.skill
                            )}
                        </strong>

                        <span
                            class="compatibility ${compatibilityClass}"
                        >
                            ${escapeHTML(
                                compatibility
                            )}
                        </span>

                    </div>

                    <p>
                        ${escapeHTML(
                            recommendation.reason
                        )}
                    </p>

                    ${
                        upgrade
                            ? `
                                <div
                                    class="upgrade-action"
                                >
                                    &rarr;
                                    ${escapeHTML(
                                        upgrade
                                    )}
                                </div>
                            `
                            : compatibility ===
                              "ALREADY DEMONSTRATED"
                                ? `
                                    <div
                                        class="upgrade-action"
                                    >
                                        &#10003;
                                        Already demonstrated
                                    </div>
                                `
                                : ""
                    }

                </div>
            `;
        }

        // =================================================
        // LEARNING & GITHUB RESOURCES
        // =================================================

        function createCuratedCard(
            resource
        ) {

            const skill =
                resource.skill ||
                "Resource";

            const type =
                resource.type ||
                "Learning Resource";

            const title =
                resource.title ||
                `${skill} Resource`;

            const description =
                resource.description ||
                "A recommended learning resource.";

            const url =
                safeUrl(
                    resource.url
                );

            let metaText =
                "Free Resource";

            let actionText =
                "Open Resource";

            if (type === "Documentation") {
                metaText =
                    "Official Documentation";
                actionText =
                    "View Documentation";
            } else if (type === "Practice") {
                metaText =
                    "Hands-on Practice";
                actionText =
                    "Start Practice";
            } else if (
                type ===
                "YouTube Tutorial Search"
            ) {
                metaText =
                    "YouTube Search";
                actionText =
                    "Search YouTube";
            }

            return `
                <article
                    class="resource-card"
                >

                    <div
                        class="resource-card-header"
                    >

                        <span
                            class="resource-skill"
                        >
                            ${escapeHTML(
                                skill
                            )}
                        </span>

                        <span
                            class="resource-type-badge"
                        >
                            ${escapeHTML(
                                type
                            )}
                        </span>

                    </div>

                    <h4>
                        ${escapeHTML(
                            title
                        )}
                    </h4>

                    <p
                        class="resource-description"
                    >
                        ${escapeHTML(
                            description
                        )}
                    </p>

                    <div
                        class="resource-meta"
                    >

                        <span>
                            ${escapeHTML(
                                metaText
                            )}
                        </span>

                        <span>
                            Free
                        </span>

                    </div>

                    <a
                        class="resource-link"
                        href="${escapeHTML(
                            url
                        )}"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        ${escapeHTML(
                            actionText
                        )}
                        &#8599;
                    </a>

                </article>
            `;
        }

        function createGitHubCard(
            resource
        ) {

            const repo =
                resource.repo || {};

            const skill =
                resource.skill ||
                "Resource";

            const isFallback =
                resource.is_fallback === true;

            const name =
                repo.full_name ||
                "GitHub Repository";

            const description =
                repo.description ||
                "A relevant learning resource.";

            const stars =
                Number(
                    repo.stargazers_count ||
                    0
                );

            const url =
                safeUrl(
                    repo.html_url
                );

            const skillLabel = isFallback
                ? `Strengthen ${escapeHTML(skill)}`
                : escapeHTML(skill);

            return `
                <article
                    class="resource-card"
                >

                    <div
                        class="resource-card-header"
                    >

                        <span
                            class="resource-skill"
                        >
                            ${skillLabel}
                        </span>

                        <span
                            class="resource-type-badge"
                        >
                            GitHub
                        </span>

                    </div>

                    <h4>
                        ${escapeHTML(
                            name
                        )}
                    </h4>

                    <p
                        class="resource-description"
                    >
                        ${escapeHTML(
                            description
                        )}
                    </p>

                    <div
                        class="resource-meta"
                    >

                        <span>
                            &#9733;
                            ${formatStars(
                                stars
                            )}
                        </span>

                        <span>
                            Relevance
                            ${Number(
                                resource.score ||
                                0
                            )}
                        </span>

                    </div>

                    <a
                        class="resource-link"
                        href="${escapeHTML(
                            url
                        )}"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        View on GitHub
                        &#8599;
                    </a>

                </article>
            `;
        }

        function createResourceCarousel(
            options
        ) {

            const title =
                options.title ||
                "Resources";

            const icon =
                options.icon ||
                "&#9679;";

            const cards =
                Array.isArray(
                    options.cards
                )
                    ? options.cards
                    : [];

            if (!cards.length) {
                return "";
            }

            const subtitle =
                `${cards.length} ` +
                (
                    cards.length === 1
                        ? "resource"
                        : "resources"
                );

            return `
                <div class="resource-group">

                    <div
                        class="resource-group-header"
                    >

                        <div
                            class="resource-group-heading"
                        >

                            <span
                                class="resource-group-icon"
                            >
                                ${icon}
                            </span>

                            <div>

                                <div
                                    class="resource-group-title"
                                >
                                    ${escapeHTML(
                                        title
                                    )}
                                </div>

                                <div
                                    class="resource-group-subtitle"
                                >
                                    ${escapeHTML(
                                        subtitle
                                    )}
                                </div>

                            </div>

                        </div>

                        <div
                            class="resource-group-controls"
                        >

                            <button
                                type="button"
                                class="resource-carousel-button"
                                data-carousel-prev
                                aria-label="Scroll ${escapeHTML(
                                    title
                                )} left"
                            >
                                &#10094;
                            </button>

                            <button
                                type="button"
                                class="resource-carousel-button"
                                data-carousel-next
                                aria-label="Scroll ${escapeHTML(
                                    title
                                )} right"
                            >
                                &#10095;
                            </button>

                        </div>

                    </div>

                    <div
                        class="resource-carousel"
                        data-carousel
                        tabindex="0"
                        role="group"
                        aria-label="${escapeHTML(
                            title
                        )}"
                    >

                        ${cards.join("")}

                    </div>

                </div>
            `;
        }

        function createResources(
            result
        ) {

            const curated =
                Array.isArray(
                    result &&
                    result.curated_resources
                )
                    ? result.curated_resources
                    : [];

            const github =
                Array.isArray(
                    result &&
                    result.github_recommendations
                )
                    ? result.github_recommendations
                    : [];

            if (!curated.length && !github.length) {

                // "No resources found for the current gap" was a lie
                // when there is no gap: a reader at 100% was told
                // resources were missing for a gap they do not have.
                const hasGap =
                    Array.isArray(
                        result &&
                        result.missing_skills
                    ) &&
                    result.missing_skills.length > 0;

                return `
                    <section
                        class="dashboard-section"
                    >

                        <div class="card-title">
                            Recommended Learning Resources
                        </div>

                        <div class="empty-state">
                            ${
                                hasGap
                                    ? "No resources found for the current gap."
                                    : "No gap to fill. Your resume already covers every skill this job lists."
                            }
                        </div>

                    </section>
                `;
            }

            const documentationCards =
                curated
                    .filter(
                        function (resource) {
                            return (
                                resource &&
                                resource.type ===
                                    "Documentation"
                            );
                        }
                    )
                    .map(
                        createCuratedCard
                    );

            const videoCards =
                curated
                    .filter(
                        function (resource) {
                            return (
                                resource &&
                                resource.type !==
                                    "Documentation"
                            );
                        }
                    )
                    .map(
                        createCuratedCard
                    );

            const githubCards =
                github.map(
                    createGitHubCard
                );

            const groups = [
                createResourceCarousel({
                    title:
                        "GitHub Projects",

                    icon:
                        "&#9733;",

                    cards:
                        githubCards
                }),

                createResourceCarousel({
                    title:
                        "Video Tutorials & Courses",

                    icon:
                        "&#9654;",

                    cards:
                        videoCards
                }),

                createResourceCarousel({
                    title:
                        "Official Documentation",

                    icon:
                        "&#128218;",

                    cards:
                        documentationCards
                })
            ].join("");

            return `
                <section
                    id="resources-section"
                    class="dashboard-section resources-section"
                >

                    <div
                        class="dashboard-section-header"
                    >

                        <div class="card-title">

                            <span class="card-icon">
                                &#9691;
                            </span>

                            Recommended Learning Resources

                        </div>

                        <span class="section-action">
                            Curated &amp; GitHub
                        </span>

                    </div>

                    <div class="resource-groups">

                        ${groups}

                    </div>

                </section>
            `;
        }

        // =================================================
        // RESOURCE CAROUSEL CONTROLS
        // =================================================

        function syncCarouselButtons(
            carousel
        ) {

            if (
                !carousel ||
                !carousel.classList
            ) {
                return;
            }

            const group =
                carousel.closest(
                    ".resource-group"
                );

            if (!group) {
                return;
            }

            const previousButton =
                group.querySelector(
                    "[data-carousel-prev]"
                );

            const nextButton =
                group.querySelector(
                    "[data-carousel-next]"
                );

            if (
                !previousButton ||
                !nextButton
            ) {
                return;
            }

            const maxScroll =
                carousel.scrollWidth -
                carousel.clientWidth;

            const position =
                Math.max(
                    0,
                    carousel.scrollLeft
                );

            const threshold = 2;

            const hasOverflow =
                maxScroll > threshold;

            const atStart =
                position <= threshold;

            const atEnd =
                position >=
                    maxScroll - threshold;

            previousButton.disabled =
                !hasOverflow || atStart;

            nextButton.disabled =
                !hasOverflow || atEnd;

            group.classList.toggle(
                "has-no-overflow",
                !hasOverflow
            );
        }

        function syncAllCarousels(
            root
        ) {

            const scope =
                root || document;

            scope
                .querySelectorAll(
                    "[data-carousel]"
                )
                .forEach(
                    syncCarouselButtons
                );
        }

        function scrollCarousel(
            carousel,
            direction
        ) {

            if (!carousel) {
                return;
            }

            const step =
                Math.max(
                    200,
                    Math.round(
                        carousel.clientWidth * 0.8
                    )
                );

            const target =
                carousel.scrollLeft +
                step * direction;

            if (
                typeof carousel.scrollTo ===
                    "function"
            ) {

                carousel.scrollTo({
                    left: target,
                    behavior: "smooth"
                });

            } else {
                carousel.scrollLeft =
                    target;
            }

            window.setTimeout(
                function () {
                    syncCarouselButtons(
                        carousel
                    );
                },
                400
            );
        }

        function initCarouselControls() {

            document.addEventListener(
                "click",
                function (event) {

                    const button =
                        event.target instanceof
                            Element
                            ? event.target.closest(
                                "[data-carousel-prev], [data-carousel-next]"
                            )
                            : null;

                    if (
                        !button ||
                        button.disabled
                    ) {
                        return;
                    }

                    const group =
                        button.closest(
                            ".resource-group"
                        );

                    if (!group) {
                        return;
                    }

                    const carousel =
                        group.querySelector(
                            "[data-carousel]"
                        );

                    if (!carousel) {
                        return;
                    }

                    event.preventDefault();

                    scrollCarousel(
                        carousel,
                        button.hasAttribute(
                            "data-carousel-next"
                        )
                            ? 1
                            : -1
                    );
                }
            );

            document.addEventListener(
                "scroll",
                function (event) {

                    const target =
                        event.target;

                    if (
                        !(target instanceof Element) ||
                        !target.hasAttribute(
                            "data-carousel"
                        )
                    ) {
                        return;
                    }

                    syncCarouselButtons(
                        target
                    );
                },
                true
            );

            window.addEventListener(
                "resize",
                function () {
                    syncAllCarousels();
                }
            );

            window.addEventListener(
                "load",
                function () {
                    syncAllCarousels();
                }
            );
        }

        // =================================================
        // FORMAT STARS
        // =================================================

        function formatStars(
            stars
        ) {

            if (stars >= 1000) {

                return (
                    (stars / 1000)
                        .toFixed(1)
                        .replace(
                            ".0",
                            ""
                        ) +
                    "k"
                );
            }

            return stars.toLocaleString();
        }

        // =================================================
        // NEXT STEPS
        // =================================================

        // The analysis already decides whether a skill is required,
        // preferred or only mentioned, and that is the difference
        // between the first thing to learn and the last. The step
        // subtitle carries it, because otherwise every line reads
        // "build this skill" no matter which one matters most.
        function nextStepImportanceNote(
            importance
        ) {

            const key =
                String(importance || "")
                    .trim()
                    .toLowerCase();

            if (key === "required") {
                return "Required for this role.";
            }

            if (key === "preferred") {
                return "Preferred for this role.";
            }

            if (key === "mentioned") {
                return "Mentioned in the posting.";
            }

            return null;
        }

        function createNextSteps(
            result
        ) {

            const priorities =
                result.skill_priorities || [];

            const missing =
                result.missing_skills || [];

            const steps = [];

            priorities.forEach(
                function (priority) {

                    if (
                        steps.length >= 4
                    ) {
                        return;
                    }

                    steps.push({
                        skill:
                            String(
                                priority.skill
                            ).trim(),

                        title:
                            `Learn ${priority.skill}`,

                        description:
                            nextStepImportanceNote(
                                priority.importance
                            ) ||
                            (priority.importance ===
                            "HIGH"
                                ? "High importance for your target role."
                                : "Build this skill as part of your gap.")
                    });
                }
            );

            missing.forEach(
                function (skill) {

                    if (
                        steps.length >= 4
                    ) {
                        return;
                    }

                    // Compare the skill itself, not the step's
                    // sentence: "Learn React Native" contains
                    // "react", so a substring test dropped the
                    // missing skill React from the list entirely.
                    const alreadyIncluded =
                        steps.some(
                            step =>
                                String(
                                    step.skill ||
                                        ""
                                )
                                    .trim()
                                    .toLowerCase() ===
                                String(skill)
                                    .trim()
                                    .toLowerCase()
                        );

                    if (!alreadyIncluded) {

                        steps.push({

                            skill:
                                String(
                                    skill
                                ).trim(),

                            title:
                                `Practice ${skill}`,

                            description:
                                "Strengthen the skill with a practical project."
                        });
                    }
                }
            );

            if (!steps.length) {

                // "Your current skill set already aligns well" is a
                // claim, and it needs skills that were actually
                // recognized to stand on. With no analysis data there
                // is nothing to align, so the card says so instead.
                const hasSkillData =
                    Array.isArray(result.job_skills) &&
                    result.job_skills.length > 0;

                steps.push(
                    hasSkillData
                        ? {
                              title: "Keep building",

                              description:
                                  "Your current skill set already aligns well."
                          }
                        : {
                              title: "Analyze again",

                              description:
                                  "This analysis has no gaps to work from yet."
                          }
                );
            }

            return `
                <section
                    class="dashboard-section"
                >

                    <div class="card-title">

                        <span class="card-icon">
                            &rarr;
                        </span>

                        Next Steps

                    </div>

                    <div
                        class="next-steps"
                        style="margin-top: 23px;"
                    >

                        ${steps.map(
                            function (
                                step,
                                index
                            ) {

                                return `
                                    <div
                                        class="next-step"
                                    >

                                        <span
                                            class="next-number"
                                        >
                                            ${index + 1}
                                        </span>

                                        <div>

                                            <h4>
                                                ${escapeHTML(
                                                    step.title
                                                )}
                                            </h4>

                                            <p>
                                                ${escapeHTML(
                                                    step.description
                                                )}
                                            </p>

                                        </div>

                                    </div>
                                `;
                            }
                        ).join("")}

                    </div>

                </section>
            `;
        }

                // =================================================
        // AI CAREER ADVICE
        // =================================================

        // =================================================
        // AI ADVICE SIGNAL CARDS
        // =================================================

// The advisor answers in fixed fields, so the section renders a
        // verdict, a standing tile, a gap tile with two evidence bars, a
        // checklist and a project note. Every number comes from the
        // deterministic analysis the backend sends; this layer only
        // formats it. A field the advisor omitted is dropped rather than
        // filled in here, so a partial answer still tells the truth.
        function adviceText(
            value
        ) {

            return typeof value ===
                "string"
                ? value.trim()
                : "";
        }

        function advicePercent(
            value
        ) {

            // Number(null) is 0, which would draw an empty bar as a
            // recorded zero. Unknown stays unknown.
            if (
                value === null ||
                value === undefined ||
                value === ""
            ) {
                return null;
            }

            const number =
                Number(value);

            if (!Number.isFinite(number)) {
                return null;
            }

            return Math.max(
                0,
                Math.min(100, number)
            );
        }

        function normalizeAdviceCards(
            raw
        ) {

            if (
                !raw ||
                typeof raw !== "object" ||
                Array.isArray(raw)
            ) {
                return null;
            }

            const verdict =
                raw.verdict &&
                typeof raw.verdict === "object"
                    ? raw.verdict
                    : {};

            const standing =
                raw.standing &&
                typeof raw.standing === "object"
                    ? raw.standing
                    : {};

            const gap =
                raw.gap &&
                typeof raw.gap === "object"
                    ? raw.gap
                    : null;

            const project =
                raw.project &&
                typeof raw.project === "object"
                    ? raw.project
                    : null;

            const cards = {
                score: advicePercent(
                    raw.score
                ),
                verdict: {
                    headline: adviceText(
                        verdict.headline
                    ),
                    summary: adviceText(
                        verdict.summary
                    ),
                },
                standing: {
                    title: adviceText(
                        standing.title
                    ),
                    body: adviceText(
                        standing.body
                    ),
                },
                gap:
                    gap &&
                    adviceText(gap.skill)
                        ? {
                              skill: adviceText(
                                  gap.skill
                              ),
                              why: adviceText(
                                  gap.why
                              ),
                              importance:
                                  adviceText(
                                      gap.importance
                                  ),
                              importancePercent:
                                  advicePercent(
                                      gap.importance_percent
                                  ),
                              demandPercent:
                                  advicePercent(
                                      gap.demand_percent
                                  ),
                          }
                        : null,
                moves: Array.isArray(
                    raw.moves
                )
                    ? raw.moves
                          .map(adviceText)
                          .filter(Boolean)
                          .slice(0, 3)
                    : [],
                project:
                    project &&
                    adviceText(project.name)
                        ? {
                              name: adviceText(
                                  project.name
                              ),
                              note: adviceText(
                                  project.note
                              ),
                          }
                        : null,
            };

            const hasContent = Boolean(
                cards.verdict.headline ||
                    cards.verdict.summary ||
                    cards.standing.title ||
                    cards.standing.body ||
                    cards.gap ||
                    cards.moves.length ||
                    (cards.project &&
                        cards.project.name)
            );

            return hasContent
                ? cards
                : null;
        }

        function renderAdviceBar(
            label,
            percent,
            valueLabel
        ) {

            const track =
                percent === null
                    ? '<div class="advice-bar advice-bar-empty"><i style="width: 0;"></i></div>'
                    : '<div class="advice-bar"><i style="width: ' +
                      percent +
                      '%;"></i></div>';

            // Label and value share the first line; the bar takes the
            // full width underneath, so the track stays long enough to
            // read on a phone.
            return `
                <div class="advice-bar-row">

                    <span class="advice-bar-label">
                        ${label}
                    </span>

                    <em class="advice-bar-value">
                        ${escapeHTML(valueLabel)}
                    </em>

                    ${track}

                </div>
            `;
        }

        // Old saved analyses were written before the advisor answered in
        // fixed fields. The row still holds the deterministic evidence
        // (score, skill priorities, projects, matched and job skills), so
        // the same cards are rebuilt from it here: no model call, and no
        // new field on old rows. Only the advisor's sentences are missing,
        // and those cards are simply left out.
        const ADVICE_IMPORTANCE_PERCENT = {
            required: 100,
            preferred: 65,
        };

        const ADVICE_IMPORTANCE_RANK = {
            required: 3,
            preferred: 2,
        };

        function adviceNumber(
            value
        ) {

            return typeof value === "number" &&
                Number.isFinite(value)
                ? value
                : null;
        }

        function adviceImportancePercent(
            importance
        ) {

            const key = String(
                importance || ""
            )
                .trim()
                .toLowerCase();

            return Object.prototype.hasOwnProperty.call(
                ADVICE_IMPORTANCE_PERCENT,
                key
            )
                ? ADVICE_IMPORTANCE_PERCENT[key]
                : 35;
        }

        function adviceGapPriority(
            priorities
        ) {

            const candidates = (
                Array.isArray(priorities)
                    ? priorities
                    : []
            ).filter(
                function (priority) {

                    return (
                        priority &&
                        typeof priority ===
                            "object" &&
                        typeof priority.skill ===
                            "string" &&
                        priority.skill.trim()
                    );
                }
            );

            if (!candidates.length) {
                return null;
            }

            const rank = function (
                priority
            ) {

                const importance =
                    ADVICE_IMPORTANCE_RANK[
                        String(
                            priority.importance ||
                                ""
                        )
                            .trim()
                            .toLowerCase()
                    ] || 1;

                const demand = adviceNumber(
                    priority.market_demand
                );

                return [
                    importance,
                    demand === null
                        ? -1
                        : demand,
                ];
            };

            return candidates.reduce(
                function (best, priority) {

                    const a = rank(priority);
                    const b = rank(best);

                    if (
                        a[0] > b[0] ||
                        (a[0] === b[0] &&
                            a[1] > b[1])
                    ) {
                        return priority;
                    }

                    return best;
                },
                candidates[0]
            );
        }

        // Old advisor text was written to a fixed outline: an assessment,
        // the gap, a practical action plan, then project advice. The
        // action list maps onto the checklist and the assessment onto the
        // standing tile, so an old row keeps the cards it earned instead
        // of dropping its prose. Anything the outline does not make
        // obvious is left out rather than guessed.
        function adviceStoredLines(
            text
        ) {

            return String(text || "")
                .replace(/<br\s*\/?>/gi, "\n")
                .replace(/\r/g, "")
                .split("\n")
                .map(function (line) {
                    return line.trim();
                });
        }

        function adviceStoredMoves(
            text
        ) {

            const lines = adviceStoredLines(text);
            let start = -1;

            lines.forEach(function (line, index) {

                if (
                    start === -1 &&
                    /action plan|next steps|what to do|do this week/i.test(
                        line
                    )
                ) {
                    start = index;
                }
            });

            if (start === -1) {
                return [];
            }

            const moves = [];

            for (
                let index = start + 1;
                index < lines.length &&
                moves.length < 3;
                index += 1
            ) {

                const line = lines[index];

                if (!line) {
                    continue;
                }

                if (/^#{1,6}\s/.test(line)) {
                    break;
                }

                const match =
                    line.match(/^[-*+]\s+(.*)$/) ||
                    line.match(/^\d+\.\s+(.*)$/);

                if (match) {
                    moves.push(
                        match[1]
                            .replace(/\*\*/g, "")
                            .trim()
                    );
                }
            }

            return moves;
        }

        // The old outline ended with project advice. That paragraph is
        // the project tile's note, taken from under its own heading.
        function adviceStoredProjectNote(
            text
        ) {

            const lines = adviceStoredLines(text);
            let collecting = false;
            const parts = [];

            for (const line of lines) {

                if (!line) {
                    if (collecting && parts.length) {
                        break;
                    }
                    continue;
                }

                if (/^#{1,6}\s|^\d+\.\s/.test(line)) {

                    if (collecting) {
                        break;
                    }

                    collecting = /project/i.test(line);
                    continue;
                }

                if (!collecting) {
                    continue;
                }

                if (/^[-*+]\s/.test(line)) {
                    break;
                }

                parts.push(
                    line
                        .replace(/\*\*/g, "")
                        .replace(/<br\s*\/?>/gi, " ")
                        .trim()
                );

                if (parts.join(" ").length > 220) {
                    break;
                }
            }

            return parts.join(" ").trim();
        }

        function adviceStoredAssessment(
            text
        ) {

            const lines = adviceStoredLines(text);
            let collecting = false;
            const parts = [];

            for (const line of lines) {

                if (!line) {
                    if (collecting && parts.length) {
                        break;
                    }
                    continue;
                }

                if (/^#{1,6}\s|^\d+\.\s/.test(line)) {

                    if (collecting) {
                        break;
                    }

                    collecting = true;
                    continue;
                }

                if (!collecting) {
                    continue;
                }

                if (/^[-*+]\s/.test(line)) {
                    break;
                }

                parts.push(
                    line
                        .replace(/\*\*/g, "")
                        .replace(/<br\s*\/?>/gi, " ")
                        .trim()
                );

                if (parts.join(" ").length > 220) {
                    break;
                }
            }

            return parts.join(" ").trim();
        }

        function deriveAdviceCards(
            result
        ) {

            if (
                !result ||
                typeof result !== "object"
            ) {
                return null;
            }

            const gap = adviceGapPriority(
                result.skill_priorities
            );

            const projects = (
                Array.isArray(
                    result.project_analysis
                )
                    ? result.project_analysis
                    : []
            ).filter(
                function (project) {

                    return (
                        project &&
                        typeof project.name ===
                            "string" &&
                        project.name.trim()
                    );
                }
            );

            const project = projects.reduce(
                function (best, candidate) {

                    const bestCount = best
                        ? (best.skills || [])
                              .length
                        : -1;

                    return (
                        candidate.skills ||
                        []
                    ).length > bestCount
                        ? candidate
                        : best;
                },
                null
            );

            const matched = Array.isArray(
                result.matched_skills
            )
                ? result.matched_skills.length
                : null;

            const total = Array.isArray(
                result.job_skills
            )
                ? result.job_skills.length
                : null;

            // A factual line stands in for the advisor's verdict: it
            // counts what the analysis actually recorded.
            const summary =
                matched !== null && total
                    ? "You match " +
                      matched +
                      " of " +
                      total +
                      " skills this role lists."
                    : "";

            return normalizeAdviceCards({
                score: result.score,
                verdict: {
                    headline: "",
                    summary: summary,
                },
                standing: {
                    title: "",
                    body: adviceStoredAssessment(
                        result.ai_advice
                    ),
                },
                gap: gap
                    ? {
                          skill: gap.skill,
                          why: "",
                          importance:
                              gap.importance,
                          importance_percent:
                              adviceImportancePercent(
                                  gap.importance
                              ),
                          demand_percent:
                              adviceNumber(
                                  gap.market_demand
                              ),
                      }
                    : null,
                moves: adviceStoredMoves(
                    result.ai_advice
                ),
                project: project
                    ? {
                          name: project.name,
                          note: adviceStoredProjectNote(
                              result.ai_advice
                          ),
                      }
                    : null,
            });
        }

        // A row whose advisor text is all it has still has to read as
        // prose. The stored text was written as markdown with a pipe
        // table, so the syntax is stripped here: no heading marks, no
        // bullet marks, no table pipes and never a literal <br>.
        function adviceProseBlocks(
            text
        ) {

            if (typeof text !== "string") {
                return [];
            }

            const lines = text
                .replace(/<br\s*\/?>/gi, "\n")
                .replace(/\r/g, "")
                .split("\n")
                .map(function (line) {
                    return line.trim();
                })
                .filter(function (line) {
                    return line.length > 0;
                })
                .filter(function (line) {
                    // Table separator rows: |---|---|
                    return !/^\|?[\s:|-]+\|[\s:|-]*$/.test(
                        line
                    );
                });

            const blocks = [];

            lines.forEach(function (line) {

                const cleaned = line
                    .replace(/^#{1,6}\s*/, "")
                    .replace(/^[-*+]\s+/, "")
                    .replace(/^\s*\|/, "")
                    .replace(/\|\s*$/, "")
                    .replace(/\s*\|\s*/g, " - ")
                    .replace(/\*\*(.*?)\*\*/g, "$1")
                    .replace(/__(.*?)__/g, "$1")
                    // \x60 is a backtick: inline-code marks go too.
                    .replace(/\x60/g, "")
                    .replace(/\s{2,}/g, " ")
                    .trim();

                if (cleaned) {
                    blocks.push(cleaned);
                }
            });

            return blocks;
        }

        function renderAdviceProse(
            text
        ) {

            return adviceProseBlocks(text)
                .map(function (block) {

                    return `
                        <p class="advice-prose-line">
                            ${escapeHTML(block)}
                        </p>
                    `;
                })
                .join("");
        }

        function renderAdviceCards(
            cards
        ) {

            const ring =
                cards.score === null
                    ? ""
                    : `
                        <div
                            class="advice-ring"
                            style="--advice-score: ${cards.score}%;"
                        >
                            <b>
                                ${Math.round(
                                    cards.score
                                )}
                            </b>
                        </div>
                    `;

            const verdict =
                cards.score !== null ||
                cards.verdict.headline ||
                cards.verdict.summary
                    ? `
                        <div class="advice-verdict">

                            ${ring}

                            <div class="advice-verdict-copy">

                                ${
                                    cards.verdict
                                        .headline
                                        ? `
                                            <div class="advice-headline">
                                                ${escapeHTML(
                                                    cards
                                                        .verdict
                                                        .headline
                                                )}
                                            </div>
                                        `
                                        : ""
                                }

                                ${
                                    cards.verdict
                                        .summary
                                        ? `
                                            <div class="advice-summary">
                                                ${escapeHTML(
                                                    cards
                                                        .verdict
                                                        .summary
                                                )}
                                            </div>
                                        `
                                        : ""
                                }

                            </div>

                        </div>
                    `
                    : "";

            const standing =
                cards.standing.title ||
                cards.standing.body
                    ? `
                        <div class="advice-tile">

                            <div class="advice-label">
                                Where you stand
                            </div>

                            ${
                                cards.standing.title
                                    ? `
                                        <div class="advice-title">
                                            ${escapeHTML(
                                                cards
                                                    .standing
                                                    .title
                                            )}
                                        </div>
                                    `
                                    : ""
                            }

                            ${
                                cards.standing.body
                                    ? `
                                        <div class="advice-body">
                                            ${escapeHTML(
                                                cards
                                                    .standing
                                                    .body
                                            )}
                                        </div>
                                    `
                                    : ""
                            }

                        </div>
                    `
                    : "";

            const gap = cards.gap
                ? `
                    <div class="advice-tile">

                        <div class="advice-label">
                            Close this gap
                        </div>

                        <div class="advice-title">
                            ${escapeHTML(
                                cards.gap.skill
                            )}
                        </div>

                        <div class="advice-bars">

                            ${renderAdviceBar(
                                "Job importance",
                                cards.gap
                                    .importancePercent,
                                cards.gap
                                    .importance ||
                                    "Not stated"
                            )}

                            ${renderAdviceBar(
                                "Recorded demand",
                                cards.gap
                                    .demandPercent,
                                cards.gap
                                    .demandPercent ===
                                    null
                                    ? "No data"
                                    : Math.round(
                                          cards
                                              .gap
                                              .demandPercent
                                      ) + "%"
                            )}

                        </div>

                        ${
                            cards.gap.why
                                ? `
                                    <div class="advice-body">
                                        ${escapeHTML(
                                            cards
                                                .gap
                                                .why
                                        )}
                                    </div>
                                `
                                : ""
                        }

                    </div>
                `
                : "";

            const moves = cards.moves.length
                ? `
                    <div class="advice-tile">

                        <div class="advice-label">
                            Do this week
                        </div>

                        <div class="advice-checks">

                            ${cards.moves
                                .map(
                                    function (
                                        move
                                    ) {

                                        return `
                                            <div class="advice-check">

                                                <i
                                                    class="advice-box"
                                                    aria-hidden="true"
                                                ></i>

                                                <span>
                                                    ${escapeHTML(
                                                        move
                                                    )}
                                                </span>

                                            </div>
                                        `;
                                    }
                                )
                                .join("")}

                        </div>

                    </div>
                `
                : "";

            const project =
                cards.project &&
                cards.project.name
                    ? `
                        <div class="advice-tile advice-tile-last">

                            <div class="advice-label">
                                In your projects
                            </div>

                            <div class="advice-title">
                                ${escapeHTML(
                                    cards.project
                                        .name
                                )}
                            </div>

                            ${
                                cards.project.note
                                    ? `
                                        <div class="advice-body">
                                            ${escapeHTML(
                                                cards.project
                                                    .note
                                            )}
                                        </div>
                                    `
                                    : ""
                            }

                        </div>
                    `
                    : "";

            return (
                verdict +
                standing +
                gap +
                moves +
                project
            );
        }

        function createAICareerAdvice(
            result
        ) {

// The advisor answers in fixed fields. A saved analysis written
            // before that only holds the evidence plus prose, so the same
            // cards are rebuilt from the row rather than shown as raw
            // markdown.
            const cards =
                normalizeAdviceCards(
                    result.ai_advice_cards
                ) ||
                deriveAdviceCards(
                    result
                );

            const advice =
                typeof result.ai_advice ===
                    "string"
                    ? result.ai_advice.trim()
                    : "";

            const unavailable =
                typeof result.ai_advice_error ===
                    "string"
                    ? result.ai_advice_error.trim()
                    : "";

            if (!cards && !advice && !unavailable) {
                return "";
            }

            return `
                <section
                    id="ai-advice-section"
                    class="dashboard-section ai-advice-section"
                >

                    <div
                        class="dashboard-section-header"
                    >

                        <div class="card-title">

                            <span class="card-icon">
                                &#10022;
                            </span>

                            AI Career Advice

                        </div>

                        <span class="section-action">
                            CareerGap Advisor
                        </span>

                    </div>

                    <div
                        class="ai-advice-content${cards ? " ai-advice-cards" : ""}"
                    >
                        ${
                            cards
                                ? renderAdviceCards(
                                      cards
                                  )
                                : advice
                                ? renderAdviceProse(
                                      advice
                                  )
                                : `
                                    <div class="empty-state">
                                        ${escapeHTML(
                                            unavailable
                                        )}
                                    </div>
                                `
                        }
                    </div>

                </section>
            `;
        }

        // =================================================
        // ANALYSIS VIEW
        // =================================================

        function setAnalysisView(view) {

    const showHistoryArea =
        view === "history" ||
        view === "saved";

    // The current results panel is only revealed once a report has
    // actually been rendered into it. Showing it empty leaves a bare
    // background band on the initial Analyze screen.
    const hasCurrentReport =
        view === "current" &&
        resultsContent &&
        resultsContent.children.length > 0;

    if (resultsSection) {
        resultsSection.classList.toggle(
            "hidden",
            !hasCurrentReport
        );
    }

    if (analysisHistorySection) {
        analysisHistorySection.classList.toggle(
            "hidden",
            !showHistoryArea
        );
    }

    if (savedAnalysisSection) {
        savedAnalysisSection.classList.toggle(
            "hidden",
            view !== "saved"
        );
    }

    if (currentAnalysisTab) {
        currentAnalysisTab.classList.toggle(
            "active",
            view === "current"
        );
    }

    if (historyTab) {
        historyTab.classList.toggle(
            "active",
            view === "history"
        );
    }

    if (savedAnalysisTab) {
        savedAnalysisTab.classList.toggle(
            "active",
            view === "saved"
        );
    }

    // The switcher is a row of tabs, so the one in view says so.
    // Without this a screen reader hears three buttons with no
    // indication of which panel is showing.
    [
        [currentAnalysisTab, view === "current"],
        [historyTab, view === "history"],
        [savedAnalysisTab, view === "saved"]
    ].forEach(function (pair) {
        const tab = pair[0];
        if (!tab) {
            return;
        }
        if (pair[1]) {
            tab.setAttribute("aria-current", "true");
        } else {
            tab.removeAttribute("aria-current");
        }
    });

    syncSubnavState();
}

        // =================================================
        // SAVE WARNING
        // =================================================

        function createSaveWarning(
            result
        ) {

// A backend-reported save failure (the server message) is
// shown at the top of the report instead of being silently
// ignored. The message text stays server-owned, exactly like
// the advisor failure. Analyses saved successfully never
// carry the field, so normal reports render nothing here.
            const message =
                typeof result.analysis_save_error ===
                    "string"
                    ? result.analysis_save_error.trim()
                    : "";

            if (!message) {
                return "";
            }

            return `
                <div
                    class="result-error save-warning"
                >

                    <h3>
                        Analysis saved to your screen, not
                        your history.
                    </h3>

                    <p>
                        ${escapeHTML(
                            message
                        )}
                    </p>

                </div>
            `;
        }

        // =================================================
        // BUILD COMPLETE DASHBOARD
        // =================================================

        function buildAnalysisMarkup(
            result
        ) {

            const top = `
                <div
                    id="overview-section"
                    class="dashboard-top"
                >

                    ${createScoreCard(
                        result
                    )}

                    ${createSkillBreakdown(
                        result
                    )}

                    ${createRoleInsights(
                        result
                    )}

                </div>
            `;

            const projects =
                createProjectAnalysis(
                    result
                );

            const resources =
                createResources(
                    result
                );

            const nextSteps =
                createNextSteps(
                    result
                );

            const aiAdvice =
                createAICareerAdvice(
                    result
                );

            const atsKeywords =
                createAtsKeywords(
                    result
                );

            return (
                createSaveWarning(
                    result
                ) +
                top +
                projects +
                atsKeywords +
                aiAdvice +
                `
                    <div
                        class="dashboard-bottom"
                    >

                        <div>
                            ${resources}
                        </div>

                        <div>
                            ${nextSteps}
                        </div>

                    </div>
                `
            );
        }

        // =================================================
        // CURRENT ANALYSIS
        // =================================================

        // The report is long and never named the job it was run
        // against. The first line of the job description is what a
        // reader recognises the role by, so that is the line the header
        // carries - but only when it reads as a role. A line that opens
        // like a sentence ("We are..."), a labelled field ("Job Title:"),
        // a bare place, or anything that runs past 64 characters and
        // ends mid-thought is dropped rather than printed, because a
        // half-line is worse than no line.
        const ROLE_WORDS =
            /(engineer|developer|designer|manager|analyst|intern|scientist|architect|consultant|director|specialist|administrator|coordinator|writer|marketer|accountant|researcher|programmer|technician|associate|officer|executive|assistant|sde|swe|qa|devops|product|operations|sales|support|recruiter|strategist|producer|editor|tester|auditor|lead|head)/i;

        const ROLE_STOP_OPENERS = [
            "we ",
            "we're",
            "our ",
            "the ",
            "this ",
            "that ",
            "about ",
            "join ",
            "looking ",
            "are ",
            "apply",
            "company",
            "location",
            "salary",
            "job ",
            "job title",
            "role:",
            "position:",
            "title:",
            "description",
            "requirements",
            "responsibilities",
            "benefits",
            "department",
            "team ",
            "you ",
            "i ",
            "my ",
            "as ",
            "at ",
            "in ",
            "for ",
            "with ",
            "and ",
            "to ",
            "please",
            "note",
            "hiring"
        ];

        const ROLE_STOP_ENDINGS = [
            "and",
            "or",
            "with",
            "to",
            "for",
            "a",
            "an",
            "the",
            "of",
            "in",
            "on",
            "at",
            "by",
            "is",
            "are",
            "be",
            "that",
            "who",
            "which"
        ];

        function roleLineFrom(
            jobDescription
        ) {

            const line = String(
                jobDescription || ""
            )
                .split("\n")
                .map(
                    function (part) {
                        return part.trim();
                    }
                )
                .filter(
                    function (part) {
                        return part.length > 0;
                    }
                )[0] || "";

            const cleaned = line
                .replace(/^[#\s]+/, "")
                .replace(/^[-*\s]+/, "")
                .replace(/\s+/g, " ")
                .trim();

            if (!cleaned) {
                return "";
            }

            // A pasted job description often starts with a whole
            // paragraph. The role is what comes before its first full
            // stop, dash or pipe.
            const cut = cleaned.search(
                /[.|•–—]/
            );

            const short = (
                cut > 12
                    ? cleaned.slice(0, cut)
                    : cleaned
            ).trim();

            if (!short || short.length > 64) {
                return "";
            }

            if (!/^[A-Z0-9]/.test(short)) {
                return "";
            }

            const lower = short.toLowerCase();

            if (
                ROLE_STOP_OPENERS.some(
                    function (opener) {
                        return lower.startsWith(
                            opener
                        );
                    }
                )
            ) {
                return "";
            }

            const words = lower
                .replace(/[^a-z0-9 ]/g, " ")
                .split(/\s+/)
                .filter(Boolean);

            if (
                !words.length ||
                ROLE_STOP_ENDINGS.indexOf(
                    words[words.length - 1]
                ) !== -1
            ) {
                return "";
            }

            if (!ROLE_WORDS.test(short)) {
                return "";
            }

            return short;
        }

        function setResultsContext(
            jobDescription
        ) {

            const wrap =
                document.getElementById(
                    "results-context"
                );

            const role =
                document.getElementById(
                    "results-context-role"
                );

            if (!wrap || !role) {
                return;
            }

            const short = roleLineFrom(
                jobDescription
            );

            if (!short) {

                wrap.hidden = true;
                role.textContent = "";

                return;
            }

            role.textContent = short;
            wrap.hidden = false;
        }

        function displayResults(
            result
        ) {

            resultsContent.innerHTML =
                buildAnalysisMarkup(
                    result
                );

            setResultsContext(
                (
                    document.getElementById(
                        "job-description"
                    ) || {}
                ).value
            );

            syncSubnavState();

            setActiveWorkspace(
                activeWorkspace
            );

            window.requestAnimationFrame(
                function () {
                    syncAllCarousels();
                }
            );

            resultsSection.classList.remove(
                "hidden"
            );

            loadingSection.classList.add(
                "hidden"
            );

            resultsSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            // The page moves to the report on its own; a screen reader
            // stayed on the button with no idea anything had arrived.
            // Focus lands on the report's heading so the new content is
            // announced, without scrolling a second time.
            const resultsHeading =
                document.getElementById("results-heading");
            if (resultsHeading) {
                resultsHeading.focus({ preventScroll: true });
            }
        }

        // =================================================
        // SAVED ANALYSIS
        // =================================================

        function normalizeSavedAnalysis(
            value
        ) {

            let result = value;

            if (
                typeof result ===
                "string"
            ) {

                try {

                    result =
                        JSON.parse(
                            result
                        );

                } catch (error) {

                    console.error(
                        "Saved analysis JSON parse error:",
                        error
                    );

                    return null;
                }
            }

            if (
                result &&
                typeof result ===
                    "object" &&
                result.analysis &&
                typeof result.analysis ===
                    "object" &&
                result.score ===
                    undefined
            ) {

                result =
                    result.analysis;
            }

            return result;
        }

        async function displaySavedAnalysis(
    savedAnalysis,
    savedJobDescription
) {

    const result =
        normalizeSavedAnalysis(
            savedAnalysis
        );

    if (
        !result ||
        typeof result !== "object"
    ) {
        savedResultsContent.innerHTML = `
            <div class="empty-state">
                Unable to display this saved analysis.
            </div>
        `;

        savedAnalysisSection.classList.remove(
            "hidden"
        );

        savedResultsContent.classList.remove(
            "hidden"
        );

        return;
    }

    // ATS keywords are attached client-side after /analyze and are
    // never written to the stored analysis, so every saved row is
    // missing them. Recompute them from the saved job description
    // with the same endpoint the live analysis uses. That endpoint
    // validates the whole request body but reads only
    // job_description, so the resume and project placeholders below
    // never influence the extracted keywords.
    if (
        !Array.isArray(result.ats_keywords) ||
        !result.ats_keywords.length
    ) {

        const jobDescription =
            typeof savedJobDescription ===
                "string"
                ? savedJobDescription.trim()
                : "";

        if (jobDescription) {

            const keywords =
                await fetchAtsKeywords({
                    resume:
                        "Saved analysis",
                    job_description:
                        jobDescription,
                    projects: [
                        {
                            name:
                                "Saved analysis",
                            description:
                                "Saved analysis"
                        }
                    ]
                });

            if (keywords) {
                result.ats_keywords =
                    keywords;
            }

        }

    }

    savedResultsContent.innerHTML = `
        <div class="saved-analysis-header">
            <div>
                <p class="eyebrow">
                    SAVED ANALYSIS
                </p>

                <h2>
                    Previous CareerGap Analysis
                </h2>

                <p>
                    You are viewing a saved analysis.
                </p>
            </div>
        </div>

        ${buildAnalysisMarkup(result)}
    `;

    window.requestAnimationFrame(
        function () {
            syncAllCarousels();
        }
    );

    savedResultsContent.classList.remove(
        "hidden"
    );

    savedAnalysisSection.classList.remove(
        "hidden"
    );

    syncSubnavState();

    savedAnalysisSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    // The saved report is rendered below and the page moves to it on
    // its own; without this the reader was left where the click
    // happened, with no idea the report had arrived.
    savedAnalysisSection.focus({ preventScroll: true });
}

        // =================================================
        // HISTORY BUTTONS
        // =================================================

        if (analysisHistoryList) {

            analysisHistoryList.addEventListener(
                "click",
                async function (event) {

                    // -------------------------------------
                    // VIEW SAVED ANALYSIS
                    // -------------------------------------

                    const viewButton =
                        event.target.closest(
                            ".history-view-button"
                        );

                    if (viewButton) {

                        const index =
                            Number(
                                viewButton.dataset
                                    .historyIndex
                            );

                        const savedAnalysis =
                            analysisHistoryData[
                                index
                            ];

                        if (!savedAnalysis) {

                            console.error(
                                "Saved analysis not found:",
                                index
                            );

                            return;
                        }


                        await displaySavedAnalysis(
                            savedAnalysis.analysis,
                            savedAnalysis.job_description
                        );

                        setAnalysisView(
                            "saved"
                        );

                        return;
                    }

                    // -------------------------------------
                    // DELETE SAVED ANALYSIS
                    // -------------------------------------

                    const deleteButton =
                        event.target.closest(
                            ".history-delete-button"
                        );

                    if (!deleteButton) {
                        return;
                    }

                    const index =
                        Number(
                            deleteButton.dataset
                                .historyIndex
                        );

                    const savedAnalysis =
                        analysisHistoryData[
                            index
                        ];

                    if (!savedAnalysis) {

                        console.error(
                            "Analysis to delete not found:",
                            index
                        );

                        return;
                    }

                    const analysisId =
                        savedAnalysis.id;

                    if (!analysisId) {

                        alert(
                            "Unable to delete this analysis."
                        );

                        return;
                    }

                    const confirmed =
                        window.confirm(
                            "Delete this analysis? This cannot be undone."
                        );

                    if (!confirmed) {
                        return;
                    }

                    deleteButton.disabled =
                        true;

                    deleteButton.textContent =
                        "…";

                    try {

                        // Deleting must not redirect away: a missing session
                        // re-renders the signed-out prompt in place instead of
                        // abandoning the view mid-action.
                        const accessToken =
                            await getAccessToken(false);

                        if (!accessToken) {

                            deleteButton.disabled =
                                false;

                            deleteButton.textContent =
                                "×";

                            await loadAnalysisHistory();

                            return;
                        }

                        const response =
                            await fetch(
                                `${API_BASE_URL}/analyses/${encodeURIComponent(
                                    analysisId
                                )}`,
                                {
                                    method:
                                        "DELETE",

                                    headers: {
                                        Authorization:
                                            `Bearer ${accessToken}`
                                    }
                                }
                            );

                        if (!response.ok) {

                            let message =
                                "Unable to delete this analysis.";

                            try {

                                const error =
                                    await response.json();

                                message =
                                    error.detail ||
                                    message;

                            } catch (_) {
                                // Keep default message.
                            }

                            throw new Error(
                                message
                            );
                        }

                        analysisHistoryData =
                            analysisHistoryData.filter(
                                function (item) {

                                    return (
                                        String(
                                            item.id
                                        ) !==
                                        String(
                                            analysisId
                                        )
                                    );
                                }
                            );

                        setAnalysisView(
                            "history"
                        );

                        await loadAnalysisHistory();

                        if (
                            typeof window.cgToast ===
                            "function"
                        ) {
                            window.cgToast(
                                "Analysis deleted"
                            );
                        }

                        // The row that held focus is gone, so focus goes
                        // somewhere real: the next row if one is left,
                        // otherwise the tab that owns the list. Without
                        // this it fell back to the page body and a
                        // keyboard user was dropped at the top.
                        const nextHistoryRow =
                            document.querySelector(
                                ".history-view-button"
                            );
                        if (nextHistoryRow) {
                            nextHistoryRow.focus({
                                preventScroll: true
                            });
                        } else if (historyTab) {
                            historyTab.focus({
                                preventScroll: true
                            });
                        }

                    } catch (error) {

                        console.error(
                            "Delete analysis error:",
                            error
                        );

                        alert(
                            describeRequestError(
                                error,
                                "Unable to delete this analysis."
                            )
                        );

                        deleteButton.disabled =
                            false;

                        deleteButton.textContent =
                            "×";
                    }
                }
            );
        }

        // =================================================
        // TAB BUTTONS
        // =================================================

        if (currentAnalysisTab) {

            currentAnalysisTab.addEventListener(
                "click",
                function () {

                    if (
                        activeWorkspace ===
                        "resume-builder"
                    ) {
                        return;
                    }

                    if (!currentAnalysis) {
                        return;
                    }

                    /* Coming back from the previous-analyses page means
                       changing workspace, the same way the Analyze item in
                       the top nav does. Already on the analyse page this
                       only swaps the panel, as it always has. */
                    if (
                        activeWorkspace !==
                        "analyze"
                    ) {

                        setActiveWorkspace(
                            "analyze"
                        );

                        if (
                            analysisTabs &&
                            !analysisTabs.classList.contains(
                                "hidden"
                            )
                        ) {

                            const reduced =
                                window.matchMedia(
                                    "(prefers-reduced-motion: reduce)"
                                ).matches;

                            /* Lands on the switcher with Current active
                               and the report right below it, the same
                               way the other page opens. */
                            analysisTabs.scrollIntoView({
                                behavior: reduced
                                    ? "auto"
                                    : "smooth",
                                block: "start",
                            });

                        } else {

                            scrollToWorkspace(
                                "analyze"
                            );
                        }

                        return;
                    }

                    setAnalysisView(
                        "current"
                    );
                }
            );
        }

        if (historyTab) {

            historyTab.addEventListener(
                "click",
                function () {

                    if (
                        activeWorkspace ===
                        "resume-builder"
                    ) {
                        return;
                    }

                    /* Previous Analyses is its own page. Swapping only the
                       analysis panel left the analyse page - form and
                       report - above the list, so the two merged into one
                       long page. This goes where Saved Analyses in the top
                       nav goes, which also loads the list. A single saved
                       analysis is the same page with one report open, so it
                       comes back to the list too. */
                    const onSavedPage =
                        activeWorkspace ===
                        "saved-analyses";

                    const savedReportOpen =
                        savedAnalysisSection &&
                        !savedAnalysisSection.classList.contains(
                            "hidden"
                        );

                    if (
                        !onSavedPage ||
                        savedReportOpen
                    ) {

                        setActiveWorkspace(
                            "saved-analyses"
                        );

                        scrollToWorkspace(
                            "saved-analyses"
                        );

                        return;
                    }

                    loadAnalysisHistory();

                }
            );
        }

        if (savedAnalysisTab) {

            savedAnalysisTab.addEventListener(
                "click",
                function () {

                    if (
                        activeWorkspace ===
                        "resume-builder"
                    ) {
                        return;
                    }

                    if (
                        savedResultsContent &&
                        savedResultsContent.innerHTML
                    ) {

                        setAnalysisView(
                            "saved"
                        );
                    }
                }
            );
        }

        // =================================================
        // ANALYZE
        // =================================================

        // Inline validation messages. A blocking alert() freezes the
        // whole page while it is open, so the form never uses one.
        function showAnalyzeError(
            message,
            field
        ) {

            if (analyzeStatus) {

                analyzeStatus.textContent =
                    message;

                analyzeStatus.classList.add(
                    "error"
                );

            }

            if (field) {

                field.focus();

            }
        }

        function clearAnalyzeError() {

            if (analyzeStatus) {

                analyzeStatus.textContent =
                    "";

                analyzeStatus.classList.remove(
                    "error"
                );

            }
        }

        if (analyzeSection) {

            analyzeSection.addEventListener(
                "input",
                clearAnalyzeError
            );

        }

        analyzeButton.addEventListener(
            "click",
            async function () {

                clearAnalyzeError();

                const data =
                    collectCareerGapData();

                if (!data.resume) {

                    showAnalyzeError(
                        "Please enter your resume or upload a resume file.",
                        resumeInput
                    );

                    return;
                }

                if (!data.job_description) {

                    showAnalyzeError(
                        "Please enter the target job description or upload a job description file.",
                        jobDescriptionInput
                    );

                    return;
                }

                // A project is required by the API, so this is two
                // different problems and used to share one message.
                // Telling someone who has entered nothing to "complete
                // every project" asks them to finish a project they
                // never started, and never says a project is needed.
                const noProjectAtAll =
                    data.projects.length === 0 ||
                    data.projects.every(
                        project =>
                            !project.name &&
                            !project.description
                    );

                const invalidProject =
                    data.projects.some(
                        project =>
                            (!project.name ||
                                !project.description) &&
                            (project.name ||
                                project.description)
                    );

                if (noProjectAtAll || invalidProject) {

                    const emptyProjectField =
                        Array.from(
                            projectsContainer.querySelectorAll(
                                ".project-input"
                            )
                        )
                            .flatMap(
                                project => [
                                    project.querySelector(
                                        ".project-name"
                                    ),
                                    project.querySelector(
                                        ".project-description"
                                    )
                                ]
                            )
                            .find(
                                field =>
                                    field &&
                                    !field.value.trim()
                            );

                    showAnalyzeError(
                        noProjectAtAll
                            ? "Add at least one project before analyzing. CareerGap reads what you have built, not only your resume."
                            : "Please complete every project name and description.",
                        emptyProjectField
                    );

                    return;
                }



                analyzeButton.disabled =
                    true;

                analyzeButton.innerHTML =
                    "Analyzing...";

                resultsSection.classList.add(
                    "hidden"
                );

                loadingSection.classList.remove(
                    "hidden"
                );

                loadingSection.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });

                syncSubnavState();

                try {

                    const result =
                        await analyzeCareerGap(
                            data
                        );



                    currentAnalysis =
                        result;

                    // The backend saves the analysis with the response.
                    // A save failure comes back as analysis_save_error and
                    // is shown at the top of the report, so only a clean
                    // response earns the confirmation.
                    if (
                        !result.analysis_save_error &&
                        typeof window.cgToast ===
                            "function"
                    ) {
                        window.cgToast(
                            "Saved to your history"
                        );
                    }

                    if (
                        currentAnalysisTab
                    ) {

                        currentAnalysisTab.disabled =
                            false;
                    }

                    displayResults(
                        result
                    );

                    setAnalysisView(
                        "current"
                    );

                } catch (error) {

                    console.error(
                        "CareerGap Error:",
                        error
                    );

                    loadingSection.classList.add(
                        "hidden"
                    );

                    resultsSection.classList.remove(
                        "hidden"
                    );

                    resultsContent.innerHTML = `
                        <div
                            class="result-error"
                        >

                            <h3>
                                Something went wrong.
                            </h3>

                            <p>
                                ${escapeHTML(
                                    describeRequestError(error)
                                )}
                            </p>

                        </div>
                    `;

                    syncSubnavState();

                } finally {

                    analyzeButton.disabled =
                        false;

                    analyzeButton.innerHTML =
                        `
                            Analyze My Career Gap
                            <span>&rarr;</span>
                        `;
                }
            }
        );

        // =================================================
        // INITIALIZE
        // =================================================

        if (currentAnalysisTab) {
            currentAnalysisTab.disabled = true;
        }

        initCarouselControls();

        loadAnalysisHistory();

        setActiveWorkspace(
            "analyze"
        );


        window.setTimeout(
            syncStickyOffsets,
            200
        );
        // =========================================================
        // RESUME BUILDER
        // =========================================================

        let resumeBuilderState = {
            resumes: [],
            selectedResumeId: null,
            selectedResume: null,
            viewMode: "empty",
            signedIn: false,
            listLoadSeq: 0,
        };

        // ATS Check modal state
        let atsCheckState = {
            abortController: null,
            pendingResumeId: null
        };

        // Holds the custom section-type dropdown controller
        // created by setupSectionTypeSelect().
        let sectionTypeSelect = null;

        const resumeElements = {
            list: document.getElementById("resume-list"),
            empty: document.getElementById("resume-list-empty"),
            loading: document.getElementById("resume-list-loading"),
            error: document.getElementById("resume-list-error"),
            createBtn: document.getElementById("create-resume-btn"),
            signedOut: document.getElementById("resume-signed-out"),
            layout: document.querySelector(".resume-builder-layout"),
            view: document.getElementById("resume-view"),
            viewTitle: document.getElementById("resume-view-title"),
            preview: document.getElementById("resume-preview"),
            setDefaultBtn: document.getElementById("resume-set-default-btn"),
            editBtn: document.getElementById("resume-edit-btn"),
            deleteBtn: document.getElementById("resume-delete-btn"),
            exportBtn: document.getElementById("resume-export-btn"),
            atsCheckBtn: document.getElementById("resume-ats-check-btn"),
            editor: document.getElementById("resume-editor"),
            editorEmpty: document.getElementById("resume-editor-empty"),
            cancelBtn: document.getElementById("resume-cancel-btn"),
            saveBtn: document.getElementById("resume-save-btn"),
            saveBtnBottom: document.getElementById("resume-save-btn-bottom"),
            form: document.getElementById("resume-form"),
            formId: document.getElementById("resume-form-id"),
            formIsDefault: document.getElementById("resume-form-is-default"),
            editorError: document.getElementById("resume-editor-error"),
            addSectionBtn: document.getElementById("add-section-btn"),
            sectionsContainer: document.getElementById("resume-sections-container"),
            linksContainer: document.getElementById("contact-links-container"),
            addLinkBtn: document.getElementById("add-link-btn"),
            summaryTextarea: document.getElementById("resume-summary"),
            summaryCount: document.getElementById("summary-count"),
            titleInput: document.getElementById("resume-title"),
            titleCount: document.getElementById("title-count"),
            // ATS Check Modal elements
            atsModal: document.getElementById("ats-check-modal"),
            atsModalClose: document.getElementById("ats-modal-close"),
            atsModalCancel: document.getElementById("ats-modal-cancel"),
            atsModalRun: document.getElementById("ats-modal-run"),
            atsModalBackdrop: document.querySelector(".ats-modal-backdrop"),
            atsModalResumeTitle: document.getElementById("ats-modal-resume-title"),
            atsModeRadios: document.querySelectorAll('input[name="ats-mode"]'),
            atsJobDescriptionField: document.querySelector(".ats-job-description-field"),
            atsJobDescription: document.getElementById("ats-job-description"),
            atsJobDescCount: document.getElementById("ats-job-desc-count"),
            atsSourceRadios: document.querySelectorAll('input[name="ats-source"]'),
            atsUploadField: document.querySelector(".ats-upload-field"),
            atsFileUpload: document.getElementById("ats-file-upload"),
        };

        async function apiRequest(path, options = {}, redirectIfMissing = true) {
            const accessToken = await getAccessToken(redirectIfMissing);

            // A missing session must never look like a successful call. Returning
            // null here would let delete and set-default drop the resume from
            // local state while the server still had it.
            if (!accessToken) {
                throw new Error("You need to sign in to manage resumes.");
            }

            // Create AbortController for timeout (65s default, configurable via
            // options.timeout). The Render free instance sleeps after inactivity
            // and a cold start was measured at ~41s, so a 30s timeout aborted
            // the first request of a session before the backend finished
            // waking. 65s outlasts the observed wake time with margin.
            const timeoutMs = options.timeout ?? 65000;
            const method = (options.method ?? "GET").toUpperCase();

            // GET and HEAD are idempotent, so when OUR timeout (not the
            // caller's signal) aborts a request while the backend is still
            // waking, one automatic retry is safe and lands on a warm
            // instance. Retrying non-idempotent methods could apply a POST
            // twice, so those fail after the single longer attempt.
            const maxAttempts = method === "GET" || method === "HEAD" ? 2 : 1;

            // Pause before an automatic retry of a transient failure (503
            // or a network-level rejection). A 503 here means the backend
            // reached a dependency hiccup (its Supabase auth confirmation
            // or similar), which usually clears in a moment; a short delay
            // keeps the retry from hitting the same instant. Tests can
            // shrink it via options.retryDelay.
            const retryDelayMs = options.retryDelay ?? 2000;
            const waitBeforeRetry = () =>
                new Promise((resolve) => setTimeout(resolve, retryDelayMs));

            // If caller provided a signal, compose it with our timeout signal
            const externalSignal = options.signal;

            for (let attempt = 1; attempt <= maxAttempts; attempt++) {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

                // Define the abort callback once so we can remove it later
                const abortCallback = () => controller.abort();
                if (externalSignal) {
                    if (externalSignal.aborted) {
                        controller.abort();
                    } else {
                        externalSignal.addEventListener("abort", abortCallback, { once: true });
                    }
                }

                try {
                    const response = await fetch(`${API_BASE_URL}${path}`, {
                        ...options,
                        signal: controller.signal,
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${accessToken}`,
                            ...options.headers,
                        },
                    });

                    // A 503 is the backend saying a dependency hiccuped
                    // (its "Authentication service is temporarily
                    // unavailable" case). For idempotent methods, wait a
                    // moment and retry once instead of painting the error.
                    if (response.status === 503 && attempt < maxAttempts) {
                        await waitBeforeRetry();
                        continue;
                    }

                    if (!response.ok) {
                        let message = "Request failed.";
                        try {
                            const error = await response.json();
                            message = error.detail || message;
                        } catch (_) {}
                        throw new Error(message);
                    }

                    // DELETE /resumes/{id} answers 204 with no body, so there is nothing
                    // to parse. Calling json() on it throws a misleading SyntaxError.
                    if (response.status === 204) {
                        return null;
                    }

                    const data = await response.json();
                    return data;
                } catch (requestError) {
                    const abortedByCaller = Boolean(
                        externalSignal && externalSignal.aborted
                    );
                    const timedOut = controller.signal.aborted && !abortedByCaller;
                    if (timedOut && attempt < maxAttempts) {
                        continue;
                    }
                    // fetch rejects with a TypeError when the request got
                    // no answer at all (connection dropped, DNS, offline).
                    // For idempotent methods that is as safe to retry as
                    // our own timeout; server answers (4xx/5xx) and parse
                    // errors are real results and are not retried.
                    const noAnswer =
                        requestError instanceof TypeError &&
                        !controller.signal.aborted;
                    if (noAnswer && attempt < maxAttempts) {
                        await waitBeforeRetry();
                        continue;
                    }
                    throw requestError;
                } finally {
                    clearTimeout(timeoutId);
                    if (externalSignal) {
                        externalSignal.removeEventListener("abort", abortCallback);
                    }
                }
            }
        }

        // The builder only works with a session, so the signed-out state is a
        // first-class view instead of an API error: the prompt replaces the
        // layout and creation is disabled rather than failing at save time.
        function setResumeSignedOut(isSignedOut) {
            resumeBuilderState.signedIn = !isSignedOut;

            resumeElements.signedOut?.classList.toggle("hidden", !isSignedOut);
            resumeElements.layout?.classList.toggle("hidden", isSignedOut);

            if (resumeElements.createBtn) {
                resumeElements.createBtn.disabled = isSignedOut;
            }
        }

        async function loadResumes() {
            // Stale-load guard: when loads overlap (for example a save
            // refreshes the list while the first load is still waiting on a
            // cold backend), only the newest load may update the list UI.
            // An older load's failure must not paint its error over the
            // newer load's state.
            const loadSeq = ++resumeBuilderState.listLoadSeq;

            resumeElements.loading.classList.remove("hidden");
            resumeElements.list.classList.add("hidden");
            resumeElements.empty.classList.add("hidden");
            resumeElements.error.classList.add("hidden");

            // A list load must not force a login redirect, the same way
            // loadAnalysisHistory reads the session without redirecting.
            // Without a session the signed-out prompt is shown instead of
            // claiming the user has no resumes.
            const accessToken = await getAccessToken(false);

            if (!accessToken) {
                resumeElements.loading.classList.add("hidden");
                setResumeSignedOut(true);
                return;
            }

            setResumeSignedOut(false);

            try {
                const data = await apiRequest("/resumes?limit=50", {}, false);

                if (!data) {
                    resumeElements.loading.classList.add("hidden");
                    return;
                }

                if (loadSeq !== resumeBuilderState.listLoadSeq) {
                    // A newer load now owns the list; keep its state.
                    return;
                }

                resumeBuilderState.resumes = Array.isArray(data) ? data : [];
                renderResumeList();
            } catch (error) {
                if (loadSeq !== resumeBuilderState.listLoadSeq) {
                    // A newer load now owns the list; keep its state.
                    return;
                }
                console.error("Load resumes error:", error);
                resumeElements.loading.classList.add("hidden");
                resumeElements.error.textContent = escapeHTML(
                    describeRequestError(error)
                );
                resumeElements.error.classList.remove("hidden");
            }
        }

        function renderResumeList() {
            resumeElements.loading.classList.add("hidden");

            if (!resumeBuilderState.resumes.length) {
                resumeElements.list.classList.add("hidden");
                resumeElements.empty.classList.remove("hidden");
                return;
            }

            resumeElements.empty.classList.add("hidden");
            resumeElements.error.classList.add("hidden");
            resumeElements.list.classList.remove("hidden");

            resumeElements.list.innerHTML = resumeBuilderState.resumes
                .map((resume) => {
                    const isDefault = resume.is_default === true;
                    const updatedDate = resume.updated_at
                        ? new Date(resume.updated_at).toLocaleDateString(undefined, {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                          })
                        : "";
                    const isActive = resume.id === resumeBuilderState.selectedResumeId;

                    return `
                        <button
                            type="button"
                            class="resume-list-item${isActive ? " active" : ""}"
                            data-resume-id="${escapeHTML(resume.id)}"
                            aria-pressed="${isActive}"
                        >
                            <div class="resume-list-item-main">
                                <span class="resume-list-item-title">${escapeHTML(resume.title)}</span>
                                <div class="resume-list-item-meta">
                                    ${isDefault ? '<span class="resume-list-item-badge default">Default</span>' : ""}
                                    ${updatedDate ? `<span class="resume-list-item-badge updated">${escapeHTML(updatedDate)}</span>` : ""}
                                </div>
                            </div>
                        </button>
                    `;
                })
                .join("");

            resumeElements.list.querySelectorAll(".resume-list-item").forEach((item) => {
                item.addEventListener("click", () => {
                    const resumeId = item.dataset.resumeId;
                    selectResume(resumeId, { reveal: true });
                });
            });
        }

        // GET /resumes returns summaries only (id, title, is_default, created_at,
        // updated_at). The document itself has to be read from GET /resumes/{id}.
        // Editing or previewing from a summary row would show an empty resume and
        // saving that back would overwrite the stored document with nothing.
        async function fetchResumeDetail(resumeId) {
            return await apiRequest(
                `/resumes/${encodeURIComponent(resumeId)}`
            );
        }

        // Brings the freshly opened resume panel into view on stacked
        // (mobile) layouts. The destination clears the sticky navbar plus a
        // small gap. When the panel is already in place, as on the
        // side-by-side desktop layout, nothing moves.
        function revealResumePanel() {
            const panel = resumeBuilderState.viewMode === "edit"
                ? resumeElements.editor
                : resumeElements.view;

            if (!panel) {
                return;
            }

            requestAnimationFrame(() => {
                const navbar = document.querySelector(".navbar");
                const stickyBottom = navbar
                    ? navbar.getBoundingClientRect().bottom
                    : 76;
                const top = panel.getBoundingClientRect().top;

                // Already visible near the top, as on the side-by-side
                // desktop layout: leave the page where it is.
                if (
                    top >= stickyBottom &&
                    top <= stickyBottom + window.innerHeight * 0.35
                ) {
                    return;
                }

                const delta = top - stickyBottom - 16;

                window.scrollTo({
                    top: Math.max(0, window.scrollY + delta),
                    behavior: prefersReducedMotion() ? "auto" : "smooth",
                });
            });
        }

        async function selectResume(resumeId, options = {}) {
            const summary = resumeBuilderState.resumes.find((r) => r.id === resumeId);
            if (!summary) {
                return;
            }

            // Clear previous ATS report when switching resumes
            const atsResults = document.getElementById("resume-ats-results");
            if (atsResults) {
                atsResults.classList.add("hidden");
                atsResults.innerHTML = "";
            }

            resumeBuilderState.selectedResumeId = resumeId;
            resumeBuilderState.viewMode = "view";
            updateViewMode();

            if (options.reveal) {
                revealResumePanel();
            }

            resumeElements.preview.innerHTML =
                '<div class="resume-loading"><div class="loading-orbit-small"></div><p>Loading...</p></div>';

            try {
                const resume = await fetchResumeDetail(resumeId);

                if (resumeBuilderState.selectedResumeId !== resumeId) {
                    return;
                }

                resumeBuilderState.selectedResume = resume;
                renderResumePreview(resume);
                renderResumeList();
            } catch (error) {
                console.error("Load resume error:", error);
                resumeElements.preview.innerHTML = `
                    <div class="resume-editor-error">
                        ${escapeHTML(describeRequestError(error))}
                    </div>
                `;
            }
        }

        function updateViewMode() {
            const { view, editor, editorEmpty } = resumeElements;

            const onView =
                resumeBuilderState.viewMode === "view";

            const onEditor =
                resumeBuilderState.viewMode === "edit";

            // The view panel starts hidden through the `hidden` attribute while
            // the editor starts hidden through the `hidden` class. Both have to
            // be cleared, otherwise the panel stays display:none either way.
            view.classList.toggle("hidden", !onView);
            view.hidden = !onView;

            editor.classList.toggle("hidden", !onEditor);
            editorEmpty.classList.toggle("hidden", onView || onEditor);

        }

        function renderResumePreview(resume) {
            resumeElements.viewTitle.textContent = escapeHTML(resume.title);
            resumeElements.setDefaultBtn.setAttribute(
                "aria-pressed",
                resume.is_default === true ? "true" : "false"
            );

            const content = resume.content || {};
            const contact = content.contact || {};
            const summary = content.summary || "";
            const sections = content.sections || [];

            let previewHtml = "";

            if (Object.keys(contact).length) {
                previewHtml += `
                    <div class="resume-preview-section">
                        <div class="resume-preview-section-title">Contact</div>
                        <div class="resume-preview-contact">
                            ${contact.full_name ? `<span class="resume-preview-contact-item"><span class="resume-preview-contact-label">Name</span>${escapeHTML(contact.full_name)}</span>` : ""}
                            ${contact.email ? `<span class="resume-preview-contact-item"><span class="resume-preview-contact-label">Email</span>${escapeHTML(contact.email)}</span>` : ""}
                            ${contact.phone ? `<span class="resume-preview-contact-item"><span class="resume-preview-contact-label">Phone</span>${escapeHTML(contact.phone)}</span>` : ""}
                            ${contact.location ? `<span class="resume-preview-contact-item"><span class="resume-preview-contact-label">Location</span>${escapeHTML(contact.location)}</span>` : ""}
                        </div>
                        ${contact.links && contact.links.length ? `
                            <div class="resume-preview-links">
                                ${contact.links.map(link => `<a class="resume-preview-link" href="${safeUrl(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(link.label)}</a>`).join("")}
                            </div>
                        ` : ""}
                    </div>
                `;
            }

            if (summary) {
                previewHtml += `
                    <div class="resume-preview-section">
                        <div class="resume-preview-section-title">Professional Summary</div>
                        <div class="resume-preview-summary">${escapeHTML(summary)}</div>
                    </div>
                `;
            }

            if (sections.length) {
                sections.forEach((section) => {
                    previewHtml += renderPreviewSection(section);
                });
            }

            if (!previewHtml) {
                previewHtml = '<div class="empty-state">This resume is empty. Click Edit to add content.</div>';
            }

            resumeElements.preview.innerHTML = previewHtml;
        }

        function renderPreviewSection(section) {
            // The heading is what the user typed and is what the API stores, so
            // it wins over the built-in label for the section title.
            const heading =
                typeof section.heading === "string" && section.heading.trim()
                    ? section.heading.trim()
                    : RESUME_SECTION_HEADINGS[section.type] ||
                      section.type;

            const items = Array.isArray(section.items) ? section.items : [];

            if (section.type === "skills") {
                const skills = items
                    .filter(
                        (skill) =>
                            typeof skill === "string" && skill.trim()
                    )
                    .map((skill) => skill.trim());

                if (!skills.length) {
                    return "";
                }

                const groups = _groupSkillsByCategory(skills);

                return `
                    <div class="resume-preview-section">
                        <div class="resume-preview-section-title">${escapeHTML(heading)}</div>
                        <div class="resume-preview-skills">
                            ${groups
                                .map((group) => `
                                    <div class="resume-preview-skill-group">
                                        <span class="resume-preview-skill-category">${escapeHTML(group.category)}</span>
                                        ${group.skills
                                            .map(
                                                (skill) =>
                                                    `<span class="resume-preview-skill">${escapeHTML(skill)}</span>`
                                            )
                                            .join("")}
                                    </div>
                                `)
                                .join("")}
                        </div>
                    </div>
                `;
            }

            if (!items.length && !section.text) {
                return "";
            }

            const entries = items
                .map((item) => {
                    const data =
                        item && typeof item === "object" ? item : {};

                    const metaParts = [];

                    if (data.location) {
                        metaParts.push(data.location);
                    }

                    if (data.start) {
                        metaParts.push(
                            data.end
                                ? `${data.start} - ${data.end}`
                                : data.start
                        );
                    }

                    const bullets = Array.isArray(data.bullets)
                        ? data.bullets.filter(Boolean)
                        : [];

                    return `
                        <div class="resume-preview-item">
                            ${
                                data.title || data.organization
                                    ? `
                                        <div class="resume-preview-item-header">
                                            <div>
                                                ${
                                                    data.title
                                                        ? `<div class="resume-preview-item-title">${escapeHTML(data.title)}</div>`
                                                        : ""
                                                }
                                                ${
                                                    data.organization
                                                        ? `<div class="resume-preview-item-subtitle">${escapeHTML(data.organization)}</div>`
                                                        : ""
                                                }
                                            </div>
                                            ${
                                                data.url
                                                    ? `<a class="resume-preview-link" href="${escapeHTML(safeUrl(data.url))}" target="_blank" rel="noopener noreferrer">Link</a>`
                                                    : ""
                                            }
                                        </div>
                                    `
                                    : ""
                            }

                            ${
                                metaParts.length
                                    ? `<div class="resume-preview-item-meta">${escapeHTML(metaParts.join(" · "))}</div>`
                                    : ""
                            }

                            ${
                                data.text
                                    ? `<div class="resume-preview-summary">${escapeHTML(data.text)}</div>`
                                    : ""
                            }

                            ${
                                bullets.length
                                    ? `
                                        <ul class="resume-preview-item-bullets">
                                            ${bullets
                                                .map(
                                                    (bullet) =>
                                                        `<li>${escapeHTML(bullet)}</li>`
                                                )
                                                .join("")}
                                        </ul>
                                    `
                                    : ""
                            }
                        </div>
                    `;
                })
                .join("");

            return `
                <div class="resume-preview-section">
                    <div class="resume-preview-section-title">${escapeHTML(heading)}</div>

                    ${
                        section.text
                            ? `<div class="resume-preview-summary">${escapeHTML(section.text)}</div>`
                            : ""
                    }

                    ${
                        entries
                            ? `<div class="resume-preview-section-content">${entries}</div>`
                            : ""
                    }
                </div>
            `;
        }

        // Opening the editor used to leave focus on the page body: the
        // panel appears below the list and a screen reader had no idea it
        // had. The heading takes focus rather than the first field, so the
        // phone's keyboard does not open on its own.
        function focusResumeEditorHeading() {
            const heading = document.getElementById("resume-editor-heading");
            if (heading) {
                heading.focus({ preventScroll: true });
            }
        }

        function createResume() {
            // Defense in depth: the button is disabled while signed out, but a
            // programmatic click must not open an editor that cannot save.
            if (!resumeBuilderState.signedIn) {
                window.location.href = "login.html";
                return;
            }

            resumeBuilderState.selectedResumeId = null;
            resumeBuilderState.selectedResume = null;
            resumeBuilderState.viewMode = "edit";
            updateViewMode();
            resetEditorForm();
            renderResumeList();
            revealResumePanel();
            focusResumeEditorHeading();
        }

        function resetEditorForm() {
            resumeElements.form.reset();
            autoGrowTextarea(resumeElements.summaryTextarea);
            resumeElements.formId.value = "";
            resumeElements.formIsDefault.value = "false";
            resumeElements.linksContainer.innerHTML = "";
            resumeElements.sectionsContainer.innerHTML = "";
            resumeElements.editorError.classList.add("hidden");
            resumeElements.editorError.textContent = "";
            updateSummaryCount();
            updateTitleCount();
            updateAddSectionButton();
        }

        function populateEditorForm(resume) {
            const content = resume.content || {};
            const contact = content.contact || {};
            const summary = content.summary || "";
            const sections = content.sections || [];

            resumeElements.formId.value = resume.id;
            resumeElements.formIsDefault.value = resume.is_default === true ? "true" : "false";

            resumeElements.titleInput.value = resume.title || "";
            updateTitleCount();

            document.getElementById("contact-full_name").value = contact.full_name || "";
            document.getElementById("contact-email").value = contact.email || "";
            document.getElementById("contact-phone").value = contact.phone || "";
            document.getElementById("contact-location").value = contact.location || "";

            resumeElements.linksContainer.innerHTML = "";
            (contact.links || []).forEach((link) => addLinkRow(link.label, link.url));

            resumeElements.summaryTextarea.value = summary;
            autoGrowTextarea(resumeElements.summaryTextarea);
            updateSummaryCount();

            resumeElements.sectionsContainer.innerHTML = "";
            sections.forEach((section) => addSectionItem(section));
        }

        async function editResume() {
            if (!resumeBuilderState.selectedResumeId) {
                return;
            }

            try {
                const resume = await fetchResumeDetail(
                    resumeBuilderState.selectedResumeId
                );

                if (resumeBuilderState.selectedResumeId !== resume.id) {
                    return;
                }

                resumeBuilderState.selectedResume = resume;
                resumeBuilderState.viewMode = "edit";
                updateViewMode();
                populateEditorForm(resume);
                focusResumeEditorHeading();
            } catch (error) {
                console.error("Open resume for editing error:", error);
                resumeElements.editorError.textContent =
                    escapeHTML(describeRequestError(error));
                resumeElements.editorError.classList.remove("hidden");
            }
        }

        async function saveResume() {
            const formData = new FormData(resumeElements.form);
            const isDefault = formData.get("is_default") === "true";
            const resumeId = formData.get("id");

            const contact = {
                full_name: formData.get("contact.full_name") || "",
                email: formData.get("contact.email") || "",
                phone: formData.get("contact.phone") || "",
                location: formData.get("contact.location") || "",
                links: [],
            };

            resumeElements.linksContainer.querySelectorAll(".resume-link-row").forEach((row) => {
                const label = row.querySelector('[name="contact.links[].label"]').value.trim();
                const url = row.querySelector('[name="contact.links[].url"]').value.trim();
                if (label || url) {
                    contact.links.push({ label, url });
                }
            });

            const summary = formData.get("summary") || "";

            const sections = [];

            resumeElements.sectionsContainer
                .querySelectorAll(".resume-section-item")
                .forEach((item) => {
                    const type = item.dataset.sectionType;

                    const headingInput =
                        item.querySelector('[name="heading"]');

                    const sectionData = {
                        type,
                        heading: headingInput
                            ? headingInput.value.trim()
                            : "",
                        text: "",
                        items: [],
                    };

                    if (type === "skills") {
                        // Skills are stored as plain strings.
                        const skills = Array.from(
                            item.querySelectorAll(
                                'input[name="skill[]"]'
                            )
                        )
                            .map((input) => input.value.trim())
                            .filter(Boolean);

                        sectionData.items = skills;

                        if (
                            sectionData.heading ||
                            sectionData.items.length
                        ) {
                            sections.push(sectionData);
                        }

                        return;
                    }

                    item.querySelectorAll(
                        ".resume-section-fields-item"
                    ).forEach((entry) => {
                        const entryData = {};

                        entry
                            .querySelectorAll(
                                ".resume-field input, .resume-field textarea"
                            )
                            .forEach((input) => {
                                const value = input.value.trim();

                                if (value) {
                                    entryData[input.name] = value;
                                }
                            });

                        const bullets = Array.from(
                            entry.querySelectorAll(
                                '.resume-bullet-row input[name="bullets[]"]'
                            )
                        )
                            .map((input) => input.value.trim())
                            .filter(Boolean);

                        if (bullets.length) {
                            entryData.bullets = bullets;
                        }

                        if (Object.keys(entryData).length) {
                            sectionData.items.push(entryData);
                        }
                    });

                    if (
                        sectionData.heading ||
                        sectionData.items.length
                    ) {
                        sections.push(sectionData);
                    }
                });

            const title = resumeElements.titleInput.value.trim();

            const payload = {
                title: title || "Untitled Resume",
                content: { contact, summary, sections },
                is_default: isDefault,
            };

            resumeElements.saveBtn.disabled = true;
            resumeElements.saveBtnBottom.disabled = true;
            resumeElements.saveBtn.textContent = "Saving...";
            resumeElements.saveBtnBottom.textContent = "Saving...";
            resumeElements.editorError.classList.add("hidden");

            try {
                let savedResume;

                // Saving never redirects on a missing session: the typed form
                // must survive so the user can sign in and press Save again.
                if (resumeId) {
                    savedResume = await apiRequest(`/resumes/${encodeURIComponent(resumeId)}`, {
                        method: "PUT",
                        body: JSON.stringify(payload),
                    }, false);
                } else {
                    savedResume = await apiRequest("/resumes", {
                        method: "POST",
                        body: JSON.stringify(payload),
                    }, false);
                }

                await loadResumes();

                // Re-read the stored resume so the preview reflects what
                // the API normalized and saved, not what was typed.
                await selectResume(savedResume.id);
            } catch (error) {
                console.error("Save resume error:", error);
                resumeElements.editorError.textContent = escapeHTML(
                    describeRequestError(error)
                );
                resumeElements.editorError.classList.remove("hidden");
            } finally {
                resumeElements.saveBtn.disabled = false;
                resumeElements.saveBtnBottom.disabled = false;
                resumeElements.saveBtn.textContent = "Save";
                resumeElements.saveBtnBottom.textContent = "Save Resume";
            }
        }

        function cancelEdit() {
            const selected = resumeBuilderState.selectedResume;

            // Re-render from the fetched detail, not the summary row, so the
            // preview does not collapse to an empty resume on cancel.
            if (resumeBuilderState.selectedResumeId && selected) {
                resumeBuilderState.viewMode = "view";
                renderResumePreview(selected);
            } else {
                resumeBuilderState.viewMode = "empty";
            }

            updateViewMode();
            resetEditorForm();
            renderResumeList();

            // The Cancel button lives inside the panel that just closed,
            // so focus would fall to the page body. It goes back to the
            // control that opened the editor instead.
            if (resumeElements.createBtn) {
                resumeElements.createBtn.focus({ preventScroll: true });
            }
        }

        async function deleteResume() {
            if (!resumeBuilderState.selectedResumeId) {
                return;
            }

            const confirmed = window.confirm("Delete this resume? This cannot be undone.");
            if (!confirmed) {
                return;
            }

            const resumeId = resumeBuilderState.selectedResumeId;
            resumeElements.deleteBtn.disabled = true;
            resumeElements.deleteBtn.textContent = "…";

            try {
                await apiRequest(`/resumes/${encodeURIComponent(resumeId)}`, {
                    method: "DELETE",
                });

                resumeBuilderState.resumes = resumeBuilderState.resumes.filter((r) => r.id !== resumeId);
                resumeBuilderState.selectedResumeId = null;
                resumeBuilderState.selectedResume = null;
                resumeBuilderState.viewMode = "empty";
                updateViewMode();
                await loadResumes();

                // The Delete button went away with the panel it lived in,
                // so focus goes to the next resume in the list, or to the
                // button that starts a new one.
                const nextResumeRow =
                    document.querySelector(".resume-list-item");
                if (nextResumeRow) {
                    nextResumeRow.focus({ preventScroll: true });
                } else if (resumeElements.createBtn) {
                    resumeElements.createBtn.focus({
                        preventScroll: true
                    });
                }
            } catch (error) {
                console.error("Delete resume error:", error);
                alert(describeRequestError(error, "Unable to delete resume."));
            } finally {
                resumeElements.deleteBtn.disabled = false;
                resumeElements.deleteBtn.textContent = "Delete";
            }
        }

        async function setDefaultResume() {
            if (!resumeBuilderState.selectedResumeId) {
                return;
            }

            const resumeId = resumeBuilderState.selectedResumeId;

            // PUT replaces the whole document, and the summary rows in the list
            // carry no content. Sending one would be rejected as an empty write
            // and would overwrite the stored resume, so the full record is read
            // first and sent back unchanged apart from the default flag.
            try {
                const current = await fetchResumeDetail(resumeId);

                const updated = await apiRequest(`/resumes/${encodeURIComponent(resumeId)}`, {
                    method: "PUT",
                    body: JSON.stringify({
                        title: current.title,
                        content: current.content || {},
                        is_default: true,
                    }),
                });

                resumeBuilderState.selectedResume = updated;
                resumeBuilderState.resumes = resumeBuilderState.resumes.map((r) =>
                    r.id === resumeId ? { ...r, is_default: true } : { ...r, is_default: false }
                );
                renderResumeList();
                renderResumePreview(updated);
            } catch (error) {
                console.error("Set default error:", error);
                alert(describeRequestError(error, "Unable to set as default."));
            }
        }

        async function exportResume() {
            if (!resumeBuilderState.selectedResumeId) {
                return;
            }

            const exportBtn = resumeElements.exportBtn;
            const originalText = exportBtn.textContent;
            exportBtn.disabled = true;
            exportBtn.textContent = "Preparing...";

            try {
                const resumeId = resumeBuilderState.selectedResumeId;
                const response = await fetch(`${API_BASE_URL}/resumes/${encodeURIComponent(resumeId)}/export`, {
                    headers: {
                        Authorization: `Bearer ${await getAccessToken()}`,
                    },
                });

                if (!response.ok) {
                    let message = "Export failed.";
                    try {
                        const error = await response.json();
                        message = error.detail || message;
                    } catch (_) {}
                    throw new Error(message);
                }

                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `${resumeBuilderState.selectedResume?.title?.replace(/\s+/g, "_") || "resume"}.pdf`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                window.URL.revokeObjectURL(url);
            } catch (error) {
                console.error("Export error:", error);
                alert(describeRequestError(error, "Failed to export PDF."));
            } finally {
                exportBtn.disabled = false;
                exportBtn.textContent = originalText;
            }
        }

        // =================================================
        // RESUME BUILDER — ATS CHECK
        // =================================================

        async function runAtsCheck() {
            // Legacy function - now opens modal instead
            openAtsCheckModal();
        }


        function createAtsCheckReport(result) {
            if (result.error) {
                return `<div class="ats-check-error"><strong>Error:</strong> ${escapeHTML(result.error)}</div>`;
            }

            const score = Number(result.overall_score || 0);
            const label = String(result.overall_label || "Unknown");
            const overallMax = Number(result.overall_max || 100);
            const scorePct = Number(result.score_percentage || 0);
            const dimensions = Array.isArray(result.dimensions) ? result.dimensions : [];
            const improvements = Array.isArray(result.improvements) ? result.improvements : [];
            const disclaimer = String(result.disclaimer || "");
            const jobProvided = result.job_description_provided === true;

            // Gauge color based on percentage
            let gaugeColor = "var(--ref-green-dark)";
            if (scorePct < 60) gaugeColor = "var(--warning-amber)";
            if (scorePct < 40) gaugeColor = "var(--error-red)";

            // Gauge progress based on percentage (not raw score)
            const circumference = 2 * Math.PI * 72;
            const dashOffset = circumference - (scorePct / 100) * circumference;

            return `
                <article class="ats-check-report">
                    <div class="ats-check-header">
                        <h3>ATS Resume Check Results</h3>
                        ${jobProvided ? '<span class="ats-job-badge">Job-specific</span>' : '<span class="ats-job-badge general">General Analysis</span>'}
                    </div>

                    <div class="ats-score-row">
                        <div class="ats-gauge" style="--gauge-color: ${gaugeColor};">
                            <svg viewBox="0 0 160 160">
                                <circle class="ats-gauge-track" cx="80" cy="80" r="72"></circle>
                                <circle class="ats-gauge-progress" cx="80" cy="80" r="72" stroke-dasharray="${circumference}" stroke-dashoffset="${dashOffset}"></circle>
                            </svg>
                            <div class="ats-gauge-center">
                                <span class="ats-score-number">${score}</span>
                                <span class="ats-score-denominator">/ ${overallMax}</span>
                                <span class="ats-score-label">${escapeHTML(label)} (${scorePct}%)</span>
                            </div>
                        </div>
                    </div>

                    <div class="ats-dimensions">
                        ${dimensions.map(d => {
                            const isNotAssessed = d.not_assessed === true;
                            const scoreDisplay = isNotAssessed
                                ? '<span class="ats-dimension-not-assessed">Not assessed</span>'
                                : `${Number(d.awarded || 0)}/${d.max}`;
                            return `
                            <div class="ats-dimension-card${isNotAssessed ? ' ats-dimension-not-assessed-card' : ''}">
                                <div class="ats-dimension-header">
                                    <strong>${escapeHTML(d.name)}</strong>
                                    <span class="ats-dimension-score">${scoreDisplay}</span>
                                </div>
                                <p class="ats-dimension-desc">${escapeHTML(d.description)}</p>
                                ${d.strengths && d.strengths.length > 0 ? `
                                    <div class="ats-dimension-strengths">
                                        <strong>Strengths:</strong>
                                        <ul>${d.strengths.map(s => `<li>${escapeHTML(s)}</li>`).join('')}</ul>
                                    </div>
                                ` : ''}
                                ${d.weaknesses && d.weaknesses.length > 0 ? `
                                    <div class="ats-dimension-weaknesses">
                                        <strong>Areas for Improvement:</strong>
                                        <ul>${d.weaknesses.map(w => `<li>${escapeHTML(w)}</li>`).join('')}</ul>
                                    </div>
                                ` : ''}
                            </div>
                        `}).join('')}
                    </div>

                    ${improvements.length > 0 ? `
                        <div class="ats-improvements">
                            <h4><span class="ats-improve-icon">&#8680;</span> Priority Improvements</h4>
                            <ol class="ats-improvement-list">
                                ${improvements.map((imp, i) => `<li><span class="improvement-number">${i + 1}</span>${escapeHTML(imp)}</li>`).join('')}
                            </ol>
                        </div>
                    ` : ''}

                    <details class="ats-disclaimer">
                        <summary>Disclaimer</summary>
                        <p>${escapeHTML(disclaimer)}</p>
                    </details>
                </article>
            `;
        }

        function addLinkRow(label = "", url = "") {
            const row = document.createElement("div");
            row.className = "resume-link-row";
            row.innerHTML = `
                <div class="resume-field">
                    <label>Label</label>
                    <input type="text" name="contact.links[].label" maxlength="80" placeholder="GitHub" value="${escapeHTML(label)}">
                </div>
                <div class="resume-field">
                    <label>URL</label>
                    <input type="url" name="contact.links[].url" maxlength="500" placeholder="https://github.com/username" value="${escapeHTML(url)}">
                </div>
                <button type="button" class="rb-remove-btn" aria-label="Remove link">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                    <span>Remove link</span>
                </button>
            `;
            row.querySelector(".rb-remove-btn").addEventListener("click", () => row.remove());
            resumeElements.linksContainer.appendChild(row);
        }

        function addSectionItem(sectionData = null) {
            const section = sectionData || { type: "", items: [] };
            const item = document.createElement("div");
            item.className = `resume-section-item section-${section.type}`;
            item.dataset.sectionType = section.type;

            const headingPlaceholder =
                RESUME_SECTION_HEADINGS[section.type] || "Section";
            const headingValue =
                typeof section.heading === "string" ? section.heading : "";

            const fieldsHtml = buildSectionFields(section);

            item.innerHTML = `
                <div class="resume-section-item-header">
                    <input
                        type="text"
                        class="resume-section-heading-input"
                        name="heading"
                        maxlength="120"
                        aria-label="Section heading"
                        placeholder="${escapeHTML(headingPlaceholder)}"
                        value="${escapeHTML(headingValue)}"
                    >
                    <div class="resume-section-item-actions">
                        <button type="button" class="rb-icon-btn nav" data-move-up aria-label="Move section up">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <polyline points="18 15 12 9 6 15"/>
                            </svg>
                        </button>
                        <button type="button" class="rb-icon-btn nav" data-move-down aria-label="Move section down">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <polyline points="6 9 12 15 18 9"/>
                            </svg>
                        </button>
                        <button type="button" class="rb-remove-btn" data-remove-section aria-label="Remove section">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <polyline points="3 6 5 6 21 6"/>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                            </svg>
                            <span>Remove section</span>
                        </button>
                    </div>
                </div>
                <div class="resume-section-fields">${fieldsHtml}</div>
            `;

            // Entry descriptions are textareas, so they grow
            // with their content instead of staying fixed.
            item.querySelectorAll("textarea").forEach(setupAutoGrow);

            item.querySelector("[data-move-up]")
                .addEventListener("click", () => moveSection(item, -1));

            item.querySelector("[data-move-down]")
                .addEventListener("click", () => moveSection(item, 1));

            item.querySelector("[data-remove-section]")
                .addEventListener("click", () => {
                    item.remove();
                    updateAddSectionButton();
                });

            resumeElements.sectionsContainer.appendChild(item);
            updateAddSectionButton();
        }

        // The backend normalizes every non-skills section to the same item shape
        // and keeps only title, organization, location, start, end, text, url and
        // bullets. Any other key is dropped server-side, so the inputs are named
        // from ITEM_TEXT_FIELDS rather than from local wording.
        const RESUME_ITEM_FIELD_LIMITS = {
            title: 200,
            organization: 200,
            location: 200,
            start: 40,
            end: 40,
            text: 4000,
            url: 500,
        };

        const RESUME_SECTION_HEADINGS = {
            skills: "Skills",
            education: "Education",
            experience: "Experience",
            projects: "Projects",
            certifications: "Certifications",
            custom: "",
        };

        // Presentation-only skill categorization for grouped display.
        // Derived from the canonical skill taxonomy in career_gap.py.
        // Does not affect stored schema — skills remain a flat string list.
        const SKILL_CATEGORIES = {
            // Programming languages
            "python": "Languages", "c": "Languages", "c++": "Languages", "java": "Languages",
            "javascript": "Languages", "typescript": "Languages", "go": "Languages",
            "rust": "Languages", "r": "Languages",
            // Data / ML
            "sql": "Data & ML", "pandas": "Data & ML", "numpy": "Data & ML",
            "scikit-learn": "Data & ML", "machine learning": "Data & ML",
            "deep learning": "Data & ML", "tensorflow": "Data & ML",
            "pytorch": "Data & ML", "keras": "Data & ML",
            "matplotlib": "Data & ML", "seaborn": "Data & ML",
            "power bi": "Data & ML", "tableau": "Data & ML", "excel": "Data & ML",
            // Backend / APIs
            "fastapi": "Backend & APIs", "flask": "Backend & APIs", "django": "Backend & APIs",
            "rest api": "Backend & APIs", "graphql": "Backend & APIs",
            // Databases
            "postgresql": "Databases", "mysql": "Databases", "mongodb": "Databases",
            "sqlite": "Databases", "redis": "Databases",
            // Cloud / DevOps
            "docker": "Cloud & DevOps", "kubernetes": "Cloud & DevOps",
            "aws": "Cloud & DevOps", "azure": "Cloud & DevOps", "google cloud": "Cloud & DevOps",
            "git": "Cloud & DevOps", "github": "Cloud & DevOps", "linux": "Cloud & DevOps",
            "github actions": "Cloud & DevOps",
            // Web / Frontend
            "html": "Frontend", "css": "Frontend", "react": "Frontend", "node.js": "Frontend",
            // Core CS
            "data structures": "Core CS", "algorithms": "Core CS",
            "object-oriented programming": "Core CS", "oop": "Core CS",
        };

        function _categorizeSkill(skill) {
            if (!skill) return "Other";
            const lower = skill.trim().toLowerCase();
            return SKILL_CATEGORIES[lower] || "Other";
        }

        function _groupSkillsByCategory(skills) {
            const groups = {};
            for (const skill of skills) {
                const cat = _categorizeSkill(skill);
                if (!groups[cat]) groups[cat] = [];
                groups[cat].push(skill);
            }
            // Order categories for consistent presentation
            const order = ["Languages", "Frontend", "Backend & APIs", "Databases", "Cloud & DevOps", "Data & ML", "Core CS", "Other"];
            const result = [];
            for (const cat of order) {
                if (groups[cat]) result.push({ category: cat, skills: groups[cat] });
            }
            for (const cat of Object.keys(groups)) {
                if (!order.includes(cat) && groups[cat]) result.push({ category: cat, skills: groups[cat] });
            }
            return result;
        }

        const RESUME_ITEM_FIELDS = {
            education: [
                { name: "title", label: "Degree", placeholder: "B.S. Computer Science" },
                { name: "organization", label: "Institution", placeholder: "University Name" },
                { name: "location", label: "Location", placeholder: "City, State" },
                { name: "start", label: "Start", placeholder: "2018" },
                { name: "end", label: "End", placeholder: "2022" },
                { name: "text", label: "Details", placeholder: "Honors, coursework, GPA", textarea: true },
            ],
            experience: [
                { name: "title", label: "Role", placeholder: "Software Engineer" },
                { name: "organization", label: "Company", placeholder: "Acme Corp" },
                { name: "location", label: "Location", placeholder: "City, State / Remote" },
                { name: "start", label: "Start", placeholder: "Jan 2022" },
                { name: "end", label: "End", placeholder: "Present" },
                { name: "text", label: "Summary", placeholder: "What you were responsible for", textarea: true },
                { name: "url", label: "URL", placeholder: "https://..." },
            ],
            projects: [
                { name: "title", label: "Project", placeholder: "Project Name" },
                { name: "organization", label: "Organization / Context", placeholder: "Company, internship, coursework" },
                { name: "text", label: "Description", placeholder: "What you built and why", textarea: true },
                { name: "url", label: "URL", placeholder: "https://github.com/..." },
            ],
            certifications: [
                { name: "title", label: "Certification", placeholder: "AWS Solutions Architect" },
                { name: "organization", label: "Issuer", placeholder: "Amazon Web Services" },
                { name: "start", label: "Date Earned", placeholder: "2023" },
                { name: "url", label: "URL", placeholder: "https://..." },
            ],
            custom: [
                { name: "title", label: "Title", placeholder: "Item Title" },
                { name: "text", label: "Description", placeholder: "Details", textarea: true },
            ],
        };

        function buildResumeFieldHtml(field, value) {
            const maxLength = RESUME_ITEM_FIELD_LIMITS[field.name] || 200;

            return `
                <div class="resume-field">
                    <label>${escapeHTML(field.label)}</label>
                    ${field.textarea
                        ? `<textarea name="${field.name}" maxlength="${maxLength}" placeholder="${escapeHTML(field.placeholder)}">${escapeHTML(value)}</textarea>`
                        : `<input type="text" name="${field.name}" maxlength="${maxLength}" placeholder="${escapeHTML(field.placeholder)}" value="${escapeHTML(value)}">`
                    }
                </div>
            `;
        }

        function buildResumeBulletHtml(bullet) {
            return `
                <div class="resume-bullet-row">
                    <input
                        type="text"
                        name="bullets[]"
                        maxlength="1000"
                        placeholder="Action → Technical work → Result (e.g., Built API with FastAPI, cut latency 40%)"
                        value="${escapeHTML(bullet)}"
                    >
                    <button
                        type="button"
                        class="rb-icon-btn danger"
                        data-remove-bullet
                        aria-label="Remove bullet"
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                    </button>
                </div>
            `;
        }

        function buildResumeEntryHtml(type, itemData, index) {
            const config = RESUME_ITEM_FIELDS[type] || RESUME_ITEM_FIELDS.custom;
            const data = itemData && typeof itemData === "object" ? itemData : {};
            const bullets = Array.isArray(data.bullets) ? data.bullets : [];

            return `
                <div class="resume-section-fields-item" data-item-index="${index}">

                    ${config
                        .map((field) =>
                            buildResumeFieldHtml(
                                field,
                                data[field.name] || ""
                            )
                        )
                        .join("")}

                    <div class="resume-bullets">
                        ${bullets.map(buildResumeBulletHtml).join("")}

                        <button
                            type="button"
                            class="rb-add-btn"
                            data-add-bullet
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <line x1="12" y1="5" x2="12" y2="19"/>
                                <line x1="5" y1="12" x2="19" y2="12"/>
                            </svg>
                            Add Bullet
                        </button>
                    </div>

                    <button
                        type="button"
                        class="rb-remove-btn resume-entry-remove"
                        data-remove-entry
                        aria-label="Remove entry"
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                        <span>Remove entry</span>
                    </button>

                </div>
            `;
        }

        function buildResumeSkillRowHtml(skill) {
            // Reuses the existing bullet row layout: an input beside a remove
            // button. No new CSS is introduced for this.
            return `
                <div class="resume-bullet-row">
                    <input
                        type="text"
                        name="skill[]"
                        maxlength="80"
                        placeholder="JavaScript"
                        value="${escapeHTML(skill)}"
                    >
                    <button
                        type="button"
                        class="rb-icon-btn danger"
                        data-remove-skill
                        aria-label="Remove skill"
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                    </button>
                </div>
            `;
        }

        function buildSkillsFieldHtml(section) {
            // A skills section stores plain strings, not objects. Sending an
            // object here is rejected by the API as "Skill 1 must be text."
            const skills = (Array.isArray(section.items) ? section.items : [])
                .filter((skill) => typeof skill === "string" && skill.trim())
                .map((skill) => skill.trim());

            // A brand-new skills section starts with one empty row ready
            // to type into; Add Skill is for the rows after that. Empty
            // rows are filtered out again on save.
            const rows = skills.length ? skills : [""];

            return `
                <div class="resume-bullets">
                    ${rows.map(buildResumeSkillRowHtml).join("")}
                </div>

                <button
                    type="button"
                    class="rb-add-btn"
                    data-add-skill
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <line x1="12" y1="5" x2="12" y2="19"/>
                        <line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                    Add Skill
                </button>
            `;
        }

        function buildSectionFields(section) {
            const type = section.type;
            const items = Array.isArray(section.items) ? section.items : [];

            // The editable section heading lives inline in the section
            // header (see addSectionItem); these are only the body fields.
            if (type === "skills") {
                return buildSkillsFieldHtml(section);
            }

            const entries = items
                .map(
                    (itemData, index) =>
                        buildResumeEntryHtml(type, itemData, index)
                )
                .join("");

            return `
                <div class="resume-section-entries">
                    ${entries}
                </div>

                <button
                    type="button"
                    class="rb-add-btn"
                    data-add-entry
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <line x1="12" y1="5" x2="12" y2="19"/>
                        <line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                    Add Entry
                </button>
            `;
        }

        function moveSection(item, direction) {
            const items = Array.from(resumeElements.sectionsContainer.querySelectorAll(".resume-section-item"));
            const index = items.indexOf(item);
            const newIndex = index + direction;
            if (newIndex < 0 || newIndex >= items.length) return;
            if (direction === -1) {
                item.parentNode.insertBefore(item, items[newIndex]);
            } else {
                item.parentNode.insertBefore(item, items[newIndex].nextSibling);
            }
        }

        function updateAddSectionButton() {
            const value = sectionTypeSelect
                ? sectionTypeSelect.getValue()
                : "";

            resumeElements.addSectionBtn.disabled = !value;
        }

        function updateSummaryCount() {
            const count = resumeElements.summaryTextarea.value.length;
            resumeElements.summaryCount.textContent = count;
        }

        function updateTitleCount() {
            const count = resumeElements.titleInput.value.length;
            resumeElements.titleCount.textContent = count;
        }

        // Accessible custom dropdown for the section-type
        // picker. Follows the ARIA listbox pattern: the
        // trigger button opens the menu, focus moves to the
        // listbox while it is open, and arrow keys move an
        // active option tracked with aria-activedescendant.
        // Selecting an option only updates the picker; a
        // section is created solely by the explicit Add
        // button.
        function setupSectionTypeSelect(onChange) {
            const trigger = document.getElementById(
                "add-section-type"
            );
            const menu = document.getElementById(
                "add-section-type-menu"
            );
            const valueText = document.getElementById(
                "add-section-type-text"
            );

            if (!trigger || !menu || !valueText) {
                return {
                    getValue: function () {
                        return "";
                    },
                    setValue: function () {},
                };
            }

            const options = Array.from(
                menu.querySelectorAll('[role="option"]')
            );

            let selectedValue = "";
            let activeIndex = 0;
            let isOpen = false;

            function getSelectedIndex() {
                return options.findIndex(
                    (option) => option.dataset.value === selectedValue
                );
            }

            function setActiveIndex(index) {
                if (!options.length) {
                    return;
                }

                activeIndex = Math.max(
                    0,
                    Math.min(index, options.length - 1)
                );

                options.forEach(function (option, position) {
                    option.classList.toggle(
                        "is-active",
                        position === activeIndex
                    );
                });

                const activeOption = options[activeIndex];

                if (activeOption) {
                    menu.setAttribute(
                        "aria-activedescendant",
                        activeOption.id
                    );

                    if (activeOption.scrollIntoView) {
                        activeOption.scrollIntoView({
                            block: "nearest",
                        });
                    }
                }
            }

            function positionMenu() {
                const rect = trigger.getBoundingClientRect();
                const menuHeight = menu.offsetHeight || 240;
                const spaceBelow =
                    window.innerHeight - rect.bottom;
                const opensUpward =
                    spaceBelow < menuHeight + 8;
                const top = opensUpward
                    ? Math.max(8, rect.top - menuHeight - 4)
                    : rect.bottom + 4;

                menu.style.top = `${top}px`;
                menu.style.left = `${rect.left}px`;
                menu.style.minWidth = `${rect.width}px`;

                const menuRect = menu.getBoundingClientRect();

                if (menuRect.right > window.innerWidth - 8) {
                    menu.style.left = `${Math.max(
                        8,
                        window.innerWidth - menuRect.width - 8
                    )}px`;
                }
            }

            function applySelection(option, shouldNotify) {
                if (!option) {
                    return;
                }

                selectedValue = option.dataset.value || "";

                options.forEach(function (candidate) {
                    const isSelected = candidate === option;

                    candidate.setAttribute(
                        "aria-selected",
                        isSelected ? "true" : "false"
                    );
                    candidate.classList.toggle(
                        "is-selected",
                        isSelected
                    );
                });

                valueText.textContent = option.textContent;
                valueText.classList.toggle(
                    "is-placeholder",
                    !selectedValue
                );

                if (shouldNotify && typeof onChange === "function") {
                    onChange(selectedValue);
                }
            }

            function open() {
                if (isOpen) {
                    return;
                }

                isOpen = true;
                positionMenu();
                menu.classList.add("is-open");
                trigger.setAttribute("aria-expanded", "true");
                setActiveIndex(getSelectedIndex());

                if (menu.focus) {
                    menu.focus();
                }
            }

            function close(returnFocus) {
                if (!isOpen) {
                    return;
                }

                isOpen = false;
                menu.classList.remove("is-open");
                trigger.setAttribute("aria-expanded", "false");
                menu.removeAttribute("aria-activedescendant");

                if (
                    returnFocus ||
                    menu.contains(document.activeElement)
                ) {
                    trigger.focus();
                }
            }

            function selectOption(option) {
                if (!option) {
                    return;
                }

                applySelection(option, true);
                close(true);
            }

            function setValue(value) {
                const option = options.find(
                    (candidate) => candidate.dataset.value === value
                );

                if (option) {
                    applySelection(option, true);
                }
            }

            trigger.addEventListener("click", function () {
                if (isOpen) {
                    close();
                } else {
                    open();
                }
            });

            trigger.addEventListener("keydown", function (event) {
                if (
                    event.key === "ArrowDown" ||
                    event.key === "ArrowUp"
                ) {
                    event.preventDefault();

                    if (!isOpen) {
                        open();
                    } else {
                        setActiveIndex(
                            activeIndex +
                                (event.key === "ArrowDown" ? 1 : -1)
                        );
                    }
                } else if (
                    event.key === "Enter" ||
                    event.key === " "
                ) {
                    if (isOpen) {
                        event.preventDefault();
                        selectOption(options[activeIndex]);
                    }
                } else if (event.key === "Escape") {
                    if (isOpen) {
                        event.preventDefault();
                        close(true);
                    }
                }
            });

            menu.addEventListener("keydown", function (event) {
                if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setActiveIndex(activeIndex + 1);
                } else if (event.key === "ArrowUp") {
                    event.preventDefault();
                    setActiveIndex(activeIndex - 1);
                } else if (
                    event.key === "Home"
                ) {
                    event.preventDefault();
                    setActiveIndex(0);
                } else if (event.key === "End") {
                    event.preventDefault();
                    setActiveIndex(options.length - 1);
                } else if (
                    event.key === "Enter" ||
                    event.key === " "
                ) {
                    event.preventDefault();
                    selectOption(options[activeIndex]);
                } else if (event.key === "Escape") {
                    event.preventDefault();
                    close(true);
                } else if (event.key === "Tab") {
                    close();
                }
            });

            options.forEach(function (option) {
                option.addEventListener("click", function () {
                    selectOption(option);
                });

                option.addEventListener("mousemove", function () {
                    const index = options.indexOf(option);

                    if (index !== -1 && index !== activeIndex) {
                        setActiveIndex(index);
                    }
                });
            });

            document.addEventListener("click", function (event) {
                if (
                    isOpen &&
                    !trigger.contains(event.target) &&
                    !menu.contains(event.target)
                ) {
                    close();
                }
            });

            window.addEventListener(
                "scroll",
                function () {
                    if (isOpen) {
                        positionMenu();
                    }
                },
                true
            );

            window.addEventListener("resize", function () {
                if (isOpen) {
                    positionMenu();
                }
            });

            applySelection(options[0], false);

            return {
                getValue: function () {
                    return selectedValue;
                },
                setValue: setValue,
                close: function () {
                    close();
                },
            };
        }

        // ATS Check modal functions
        function setupAtsModalListeners() {
            if (!resumeElements.atsModal) return;

            // Close modal on backdrop click (only when clicking the backdrop itself, not content)
            resumeElements.atsModalBackdrop?.addEventListener("click", function (event) {
                if (event.target === event.currentTarget) {
                    closeAtsCheckModal();
                }
            });

            // Close modal on close button click
            resumeElements.atsModalClose?.addEventListener("click", closeAtsCheckModal);

            // Close modal on cancel button click
            resumeElements.atsModalCancel?.addEventListener("click", closeAtsCheckModal);

            // Mode radio change - toggle job description field visibility and update run button
            resumeElements.atsModeRadios?.forEach(function (radio) {
                radio.addEventListener("change", function () {
                    const mode = radio.value;
                    if (resumeElements.atsJobDescriptionField) {
                        resumeElements.atsJobDescriptionField.classList.toggle("hidden", mode !== "job-specific");
                    }
                    updateAtsModalRunButton();
                });
            });

            // Source radio change - toggle upload field visibility and update run button
            resumeElements.atsSourceRadios?.forEach(function (radio) {
                radio.addEventListener("change", function () {
                    const source = radio.value;
                    if (resumeElements.atsUploadField) {
                        resumeElements.atsUploadField.classList.toggle("hidden", source !== "upload");
                    }
                    updateAtsModalRunButton();
                });
            });

            // Job description input - enforce 20k char limit, update run button, and auto-grow
            resumeElements.atsJobDescription?.addEventListener("input", function () {
                if (this.value.length > 20000) {
                    this.value = this.value.slice(0, 20000);
                }
                const count = this.value.length;
                if (resumeElements.atsJobDescCount) {
                    resumeElements.atsJobDescCount.textContent = count;
                }
                updateAtsModalRunButton();

                // Auto-grow textarea
                this.style.height = "auto";
                const maxHeight = parseInt(getComputedStyle(this).maxHeight, 10) || 300;
                const newHeight = Math.min(this.scrollHeight, maxHeight);
                this.style.height = newHeight + "px";
            });

            // File upload - validate PDF type and 5MB size
            resumeElements.atsFileUpload?.addEventListener("change", function () {
                const file = this.files?.[0];
                const wrapper = this.closest(".ats-file-upload-wrapper");
                const selectedDiv = wrapper?.querySelector(".ats-file-selected");
                const fileNameSpan = selectedDiv?.querySelector(".ats-file-name");
                const label = wrapper?.querySelector(".ats-file-upload-label");

                if (file) {
                    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
                    const maxSize = 5 * 1024 * 1024; // 5 MB
                    if (!isPdf || file.size > maxSize) {
                        this.value = "";
                        alert(isPdf ? "File size must not exceed 5 MB." : "Please select a PDF file.");
                    } else if (selectedDiv && fileNameSpan && label) {
                        fileNameSpan.textContent = file.name;
                        selectedDiv.classList.remove("hidden");
                        label.classList.add("hidden");
                    }
                } else if (selectedDiv && label) {
                    selectedDiv.classList.add("hidden");
                    label.classList.remove("hidden");
                }
                updateAtsModalRunButton();
            });

            // Remove selected file
            document.querySelectorAll(".ats-file-remove").forEach(function (btn) {
                btn.addEventListener("click", function () {
                    const wrapper = this.closest(".ats-file-upload-wrapper");
                    const input = wrapper?.querySelector(".ats-file-upload-input");
                    const selectedDiv = wrapper?.querySelector(".ats-file-selected");
                    const label = wrapper?.querySelector(".ats-file-upload-label");
                    if (input) {
                        input.value = "";
                    }
                    if (selectedDiv) {
                        selectedDiv.classList.add("hidden");
                    }
                    if (label) {
                        label.classList.remove("hidden");
                    }
                    updateAtsModalRunButton();
                });
            });

            // Run button
            resumeElements.atsModalRun?.addEventListener("click", runAtsCheckFromModal);

            // Retry button (event delegation on results container)
            const resultsContainer = document.getElementById("resume-ats-results");
            if (resultsContainer) {
                resultsContainer.addEventListener("click", function (event) {
                    const retryBtn = event.target?.closest(".ats-retry-btn");
                    if (retryBtn && resultsContainer.contains(retryBtn)) {
                        runAtsCheckFromModal();
                    }
                });
            }
        }

        function openAtsCheckModal() {
            if (!resumeBuilderState.selectedResumeId) {
                alert("Please select a resume from the list before running an ATS check.");
                return;
            }

            const selectedResume = resumeBuilderState.resumes.find(
                function (r) { return r.id === resumeBuilderState.selectedResumeId; }
            );
            if (!selectedResume) {
                alert("Selected resume not found. Please try selecting again.");
                return;
            }

            // Update modal with selected resume title
            resumeElements.atsModalResumeTitle.textContent = selectedResume.title;

            // Reset modal state
            resumeElements.atsModeRadios.forEach(function (r) {
                r.checked = r.value === "general";
            });
            if (resumeElements.atsJobDescriptionField) {
                resumeElements.atsJobDescriptionField.classList.add("hidden");
            }
            resumeElements.atsJobDescription.value = "";
            resumeElements.atsJobDescription.style.height = "auto";
            if (resumeElements.atsJobDescCount) {
                resumeElements.atsJobDescCount.textContent = "0";
            }

            resumeElements.atsSourceRadios.forEach(function (r) {
                r.checked = r.value === "saved";
            });
            if (resumeElements.atsUploadField) {
                resumeElements.atsUploadField.classList.add("hidden");
            }
            resumeElements.atsFileUpload.value = "";
            // Reset file upload UI
            const fileWrapper = resumeElements.atsFileUpload?.closest(".ats-file-upload-wrapper");
            const fileSelected = fileWrapper?.querySelector(".ats-file-selected");
            const fileLabel = fileWrapper?.querySelector(".ats-file-upload-label");
            if (fileSelected) {
                fileSelected.classList.add("hidden");
            }
            if (fileLabel) {
                fileLabel.classList.remove("hidden");
            }

            // Enable run button for saved resume (no upload needed)
            resumeElements.atsModalRun.disabled = false;

            // Show modal
            atsModalOpener =
                document.activeElement instanceof HTMLElement
                    ? document.activeElement
                    : null;
            resumeElements.atsModal.classList.remove("hidden");
            resumeElements.atsModal.querySelector(".ats-modal-content").focus();

            // The panel says aria-modal, so the keyboard has to stay in
            // it and Escape has to close it. Without this, Tab walked
            // out into the page behind a panel it could not see.
            if (!atsModalKeyHandler) {
                atsModalKeyHandler = function (event) {
                    if (event.key === "Escape") {
                        event.preventDefault();
                        closeAtsCheckModal();
                        return;
                    }
                    if (event.key !== "Tab") {
                        return;
                    }
                    const stops = Array.prototype.filter.call(
                        resumeElements.atsModal.querySelectorAll(
                            'button, [href], input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])'
                        ),
                        function (el) {
                            return (
                                !el.disabled &&
                                el.getClientRects().length > 0
                            );
                        }
                    );
                    if (!stops.length) {
                        return;
                    }
                    const first = stops[0];
                    const last = stops[stops.length - 1];
                    const inside = resumeElements.atsModal.contains(
                        document.activeElement
                    );
                    if (!inside) {
                        event.preventDefault();
                        first.focus();
                        return;
                    }
                    if (event.shiftKey && document.activeElement === first) {
                        event.preventDefault();
                        last.focus();
                    } else if (
                        !event.shiftKey &&
                        document.activeElement === last
                    ) {
                        event.preventDefault();
                        first.focus();
                    }
                };
                document.addEventListener("keydown", atsModalKeyHandler);
            }
        }

        let atsModalOpener = null;
        let atsModalKeyHandler = null;

        function closeAtsCheckModal() {
            resumeElements.atsModal.classList.add("hidden");
            if (atsModalKeyHandler) {
                document.removeEventListener("keydown", atsModalKeyHandler);
                atsModalKeyHandler = null;
            }
            // Closing a modal hands focus back to whatever opened it,
            // instead of dropping the reader at the top of the page.
            if (atsModalOpener && atsModalOpener.focus) {
                atsModalOpener.focus({ preventScroll: true });
            }
            atsModalOpener = null;
        }

        function updateAtsModalRunButton() {
            const mode = document.querySelector('input[name="ats-mode"]:checked')?.value;
            const source = document.querySelector('input[name="ats-source"]:checked')?.value;
            const jobDesc = resumeElements.atsJobDescription.value.trim();
            const file = resumeElements.atsFileUpload.files?.[0];

            let canRun = false;
            if (source === "saved" && resumeBuilderState.selectedResumeId) {
                canRun = true;
            } else if (source === "upload" && file) {
                const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
                const maxSize = 5 * 1024 * 1024; // 5 MB
                if (isPdf && file.size <= maxSize) {
                    canRun = true;
                }
            }

            if (mode === "job-specific" && !jobDesc) {
                canRun = false;
            }
            if (jobDesc.length > 20000) {
                canRun = false;
            }

            resumeElements.atsModalRun.disabled = !canRun;
        }

        async function runAtsCheckFromModal() {
            const mode = document.querySelector('input[name="ats-mode"]:checked')?.value;
            const source = document.querySelector('input[name="ats-source"]:checked')?.value;
            const jobDesc = resumeElements.atsJobDescription.value.trim();
            const file = resumeElements.atsFileUpload.files?.[0];

            // Prevent duplicate submissions
            if (atsCheckState.abortController) {
                atsCheckState.abortController.abort();
            }
            atsCheckState.abortController = new AbortController();
            const currentResumeId = resumeBuilderState.selectedResumeId;
            atsCheckState.pendingResumeId = currentResumeId;

            const runBtn = resumeElements.atsModalRun;
            const btnText = runBtn.querySelector(".ats-btn-text");
            const btnLoading = runBtn.querySelector(".ats-btn-loading");
            runBtn.disabled = true;
            btnText.classList.add("hidden");
            btnLoading.classList.remove("hidden");

            const resultsContainer = document.getElementById("resume-ats-results");
            resultsContainer.classList.add("hidden");
            resultsContainer.innerHTML = "";

            try {
                const formData = new FormData();

                if (source === "saved") {
                    if (!currentResumeId) throw new Error("No resume selected");
                    formData.append("resume_id", currentResumeId);
                } else if (source === "upload") {
                    if (!file) throw new Error("No PDF file selected");
                    formData.append("file", file);
                }

                if (mode === "job-specific" && jobDesc) {
                    formData.append("job_description", jobDesc);
                }

                const response = await fetch(`${API_BASE_URL}/ats/analyze-resume`, {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${await getAccessToken()}`,
                    },
                    body: formData,
                    signal: atsCheckState.abortController.signal,
                });

                // Check if resume was switched during request
                if (atsCheckState.pendingResumeId !== resumeBuilderState.selectedResumeId) {
                    return;
                }

                if (!response.ok) {
                    let message = "ATS analysis failed.";
                    try {
                        const error = await response.json();
                        message = error.detail || message;
                    } catch (_) {}
                    throw new Error(message);
                }

                const result = await response.json();

                // Double-check resume still matches
                if (atsCheckState.pendingResumeId !== resumeBuilderState.selectedResumeId) {
                    return;
                }

                // Display results
                resultsContainer.innerHTML = createAtsCheckReport(result);
                resultsContainer.classList.remove("hidden");

                // Close modal on success
                closeAtsCheckModal();

            } catch (error) {
                if (error.name === "AbortError") {
                    return;
                }
                console.error("ATS check error:", error);
                resultsContainer.innerHTML = `
                    <div class="ats-check-error">
                        <strong>ATS Check Failed:</strong> ${escapeHTML(error.message || "Unknown error")}
                        <button type="button" class="ats-retry-btn">Retry</button>
                    </div>
                `;
                resultsContainer.classList.remove("hidden");
            } finally {
                atsCheckState.abortController = null;
                atsCheckState.pendingResumeId = null;
                runBtn.disabled = false;
                btnText.classList.remove("hidden");
                btnLoading.classList.add("hidden");
                updateAtsModalRunButton();
            }
        }


        // ATS Check modal functions

        function initResumeBuilder() {
            resumeElements.createBtn.addEventListener("click", createResume);
            resumeElements.editBtn.addEventListener("click", editResume);
            resumeElements.cancelBtn.addEventListener("click", cancelEdit);
            resumeElements.saveBtn.addEventListener("click", saveResume);
            resumeElements.saveBtnBottom.addEventListener("click", saveResume);
            resumeElements.deleteBtn.addEventListener("click", deleteResume);
            resumeElements.setDefaultBtn.addEventListener("click", setDefaultResume);
            resumeElements.exportBtn.addEventListener("click", exportResume);

            if (resumeElements.atsCheckBtn) {
                resumeElements.atsCheckBtn.addEventListener("click", runAtsCheck);
            setupAtsModalListeners();
            }

            sectionTypeSelect = setupSectionTypeSelect(
                updateAddSectionButton
            );

            resumeElements.addSectionBtn.addEventListener("click", () => {
                const type = sectionTypeSelect
                    ? sectionTypeSelect.getValue()
                    : "";

                if (type) {
                    // Seed one empty entry (one empty skill row for
                    // skills) so the section is ready to fill the
                    // moment it appears; Add Entry/Add Skill is then
                    // only needed for the second entry onward. Empty
                    // starter entries are dropped on save, so nothing
                    // blank is stored.
                    const starterItems =
                        type === "skills" ? [] : [null];
                    addSectionItem({ type, items: starterItems });
                    sectionTypeSelect.setValue("");
                    updateAddSectionButton();

                    // Bring the new section into view and put the
                    // cursor in its first field.
                    const newSection =
                        resumeElements.sectionsContainer
                            .lastElementChild;
                    if (newSection) {
                        newSection.scrollIntoView({
                            behavior: "smooth",
                            block: "start",
                        });
                        const firstField = newSection.querySelector(
                            ".resume-section-fields input, " +
                                ".resume-section-fields textarea"
                        );
                        if (firstField) {
                            firstField.focus({ preventScroll: true });
                        }
                    }
                }
            });

            resumeElements.addLinkBtn.addEventListener("click", () => addLinkRow());

            resumeElements.summaryTextarea.addEventListener("input", updateSummaryCount);

            setupAutoGrow(resumeElements.summaryTextarea);

            resumeElements.titleInput.addEventListener("input", updateTitleCount);

            // Enter inside a skill input appends the next skill row and moves
            // focus to it, matching how the Add Skill button behaves.
            resumeElements.sectionsContainer.addEventListener(
                "keydown",
                (event) => {
                    // Enter also confirms an IME composition candidate;
                    // never add a row for that keypress.
                    if (event.key !== "Enter" || event.isComposing) {
                        return;
                    }

                    const input =
                        event.target instanceof Element &&
                        event.target.matches('[name="skill[]"]') &&
                        event.target.closest(".section-skills")
                            ? event.target
                            : null;

                    if (!input) {
                        return;
                    }

                    // A new row only follows a filled one, so repeated
                    // Enter on an empty row cannot chain empty rows.
                    if (!input.value.trim()) {
                        return;
                    }

                    event.preventDefault();

                    const skillsList = input.closest(".resume-bullets");

                    if (!skillsList) {
                        return;
                    }

                    skillsList.insertAdjacentHTML(
                        "beforeend",
                        buildResumeSkillRowHtml("")
                    );

                    const newSkillInput = skillsList.lastElementChild?.querySelector(
                        '[name="skill[]"]'
                    );

                    if (newSkillInput) {
                        newSkillInput.focus();
                    }
                }
            );

            resumeElements.sectionsContainer.addEventListener("click", (event) => {
                const target =
                    event.target instanceof Element
                        ? event.target
                        : null;

                if (!target) {
                    return;
                }

                // Adds an entry inside the section that was clicked. Creating a
                // whole new section here duplicated the section instead.
                if (target.closest("[data-add-entry]")) {
                    const sectionItem = target.closest(
                        ".resume-section-item"
                    );

                    if (!sectionItem) {
                        return;
                    }

                    const entries = sectionItem.querySelector(
                        ".resume-section-entries"
                    );

                    if (!entries) {
                        return;
                    }

                    const index = entries.children.length;

                    entries.insertAdjacentHTML(
                        "beforeend",
                        buildResumeEntryHtml(
                            sectionItem.dataset.sectionType,
                            null,
                            index
                        )
                    );

                    const newEntry = entries.lastElementChild;

                    if (newEntry) {
                        newEntry
                            .querySelectorAll("textarea")
                            .forEach(setupAutoGrow);
                    }

                    return;
                }

                if (target.closest("[data-add-bullet]")) {
                    const bullets = target.closest(".resume-bullets");

                    bullets.insertAdjacentHTML(
                        "beforeend",
                        buildResumeBulletHtml("")
                    );

                    return;
                }

                if (target.closest("[data-add-skill]")) {
                    // The Add Skill button is a sibling of the
                    // .resume-bullets container, not a descendant,
                    // so the container must be resolved from the
                    // enclosing section item.
                    const sectionItem = target.closest(
                        ".resume-section-item"
                    );

                    if (!sectionItem) {
                        return;
                    }

                    const skillsList = sectionItem.querySelector(
                        ".resume-bullets"
                    );

                    if (!skillsList) {
                        return;
                    }

                    skillsList.insertAdjacentHTML(
                        "beforeend",
                        buildResumeSkillRowHtml("")
                    );

                    const newSkillInput = skillsList.lastElementChild?.querySelector(
                        'input[name="skill[]"]'
                    );

                    if (newSkillInput) {
                        newSkillInput.focus();
                    }

                    return;
                }

                if (target.closest("[data-remove-entry]")) {
                    const entry = target.closest(
                        ".resume-section-fields-item"
                    );

                    if (entry) {
                        entry.remove();
                    }

                    return;
                }

                if (target.closest("[data-remove-bullet]")) {
                    const row = target.closest(".resume-bullet-row");

                    if (row) {
                        row.remove();
                    }

                    return;
                }

                if (target.closest("[data-remove-skill]")) {
                    const row = target.closest(".resume-bullet-row");

                    if (row) {
                        row.remove();
                    }
                }
            });

            loadResumes();
        }

        // =========================================================
        // INTERVIEW STUDIO MODULE
        // =========================================================

        interviewStudio = (function () {
            let session = null;
            let questions = [];
            let resumeLoadId = 0;
            let historyLoadId = 0;

            function showError(element, message) {
                if (element) {
                    element.textContent = message;
                    element.classList.remove("hidden");
                }
            }

            function hideError(element) {
                if (element) {
                    element.textContent = "";
                    element.classList.add("hidden");
                }
            }

            function setButtonLoading(button, loading, textElement, loadingElement) {
                if (!button) return;
                button.disabled = loading;
                // A button that starts long work becomes the progress
                // indicator for that work.
                button.classList.toggle("cg-progress", loading);
                button.classList.toggle("is-progressing", loading);
                button.setAttribute("aria-busy", loading ? "true" : "false");
                if (textElement) textElement.classList.toggle("hidden", loading);
                if (loadingElement) loadingElement.classList.toggle("hidden", !loading);
            }

            function resetPanels() {
                // Reset all interview studio internal panels to initial state
                session = null;
                questions = [];

                if (interviewSetupForm) {
                    interviewSetupForm.classList.remove("hidden");
                    interviewSetupForm.reset();
                }
                if (interviewQuestionsPanel) {
                    interviewQuestionsPanel.classList.add("hidden");
                }
                if (interviewQuestionList) {
                    interviewQuestionList.innerHTML = "";
                }
                if (interviewFeedbackModal) {
                    closeInterviewFeedbackModal();
                }
                if (interviewReview) {
                    interviewReview.classList.add("hidden");
                }
                if (interviewHistory) {
                    interviewHistory.classList.remove("hidden");
                }
                if (interviewSetupError) {
                    hideError(interviewSetupError);
                }
                // Reset progress
                if (interviewProgressText) {
                    interviewProgressText.textContent = "Question 1 of 5";
                }
                if (interviewProgressFill) {
                    interviewProgressFill.style.width = "0%";
                }
            }

            function hasUnsavedAnswers() {
                if (!interviewQuestionList || !questions.length) return false;
                const textareas = interviewQuestionList.querySelectorAll("textarea.interview-answer-input");
                return Array.from(textareas).some(function (ta) { return ta.value.trim() !== ""; });
            }

            async function loadResumesIntoSelector() {
                if (!interviewResumeSelectEl || !interviewResumeOptions) return;

                const thisLoadId = ++resumeLoadId;

                try {
                    const accessToken = await getAccessToken(false);
                    if (!accessToken) return;
                    if (thisLoadId !== resumeLoadId) return; // Stale request

                    const resumes = await apiRequest("/resumes?limit=50", {}, false);
                    if (thisLoadId !== resumeLoadId) return; // Stale request
                    if (!resumes || !Array.isArray(resumes)) {
                        // Show empty state - keep "None" option only
                        populateCustomOptions(interviewResumeOptions, [{ value: "", label: "None — practice without resume context" }], "");
                        return;
                    }

                    // Deduplicate by ID in case API returns duplicates
                    const seen = new Set();
                    const uniqueResumes = resumes.filter(function (r) {
                        if (seen.has(r.id)) return false;
                        seen.add(r.id);
                        return true;
                    });

                    // Group by title to identify duplicates
                    const titleCounts = {};
                    uniqueResumes.forEach(function (r) {
                        const title = r.title || "Untitled Resume";
                        titleCounts[title] = (titleCounts[title] || 0) + 1;
                    });

                    const options = [{ value: "", label: "None — practice without resume context" }];
                    uniqueResumes.forEach(function (resume) {
                        const title = resume.title || "Untitled Resume";
                        let label = title;
                        // Disambiguate duplicate titles with short ID
                        if (titleCounts[title] > 1) {
                            const shortId = resume.id.slice(0, 8);
                            label = `${title} (${shortId})`;
                        }
                        options.push({ value: resume.id, label: label });
                    });

                    if (thisLoadId !== resumeLoadId) return; // Stale request
                    populateCustomOptions(interviewResumeOptions, options, interviewResumeInput.value);
                } catch (error) {
                    if (thisLoadId !== resumeLoadId) return; // Stale request
                    console.error("Failed to load resumes for interview studio:", error);
                    // Show error state in dropdown
                    populateCustomOptions(interviewResumeOptions, [{ value: "", label: "Failed to load resumes — try again" }], "");
                }
            }

            function renderQuestions() {
                if (!interviewQuestionList || !questions.length) return;

                interviewQuestionList.innerHTML = questions.map(function (q, index) {
                    const typeLabels = {
                        technical: "Technical",
                        behavioral: "Behavioral",
                        project: "Project-Based"
                    };
                    const typeLabel = typeLabels[q.type] || q.type;

                    return `
                        <article class="interview-question-card" data-index="${index}">
                            <header class="interview-question-header">
                                <span class="interview-question-type">${escapeHTML(typeLabel)}</span>
                                <span class="interview-question-number">Question ${index + 1} of ${questions.length}</span>
                            </header>
                            <p class="interview-question-text">${escapeHTML(q.text)}</p>
                            <textarea
                                class="interview-answer-input"
                                name="answer_${index}"
                                placeholder="Type your answer here..."
                                required
                                maxlength="5000"
                            ></textarea>
                        </article>
                    `;
                }).join("");

                updateProgress();
            }

            function updateProgress() {
                if (!interviewProgressText || !interviewProgressFill) return;
                if (!questions.length) return;
                const answered = interviewQuestionList.querySelectorAll("textarea:not(:placeholder-shown)").length;
                // The first unanswered question is where the reader is. Once
                // every question is answered there is no next one, so the
                // count stops at the last question instead of reading
                // "Question 6 of 5".
                const current = Math.min(answered + 1, questions.length);
                interviewProgressText.textContent = `Question ${current} of ${questions.length}`;
                interviewProgressFill.style.width = `${(answered / questions.length) * 100}%`;
            }

            let isSubmitting = false;

            async function submitAnswers(event) {
                if (event) event.preventDefault();

                if (isSubmitting) return;
                if (!session) return;

                // Collect answers
                const textareas = interviewQuestionList.querySelectorAll("textarea.interview-answer-input");
                const answers = Array.from(textareas).map(function (ta) {
                    return ta.value.trim();
                });

                // Validate all answers present and within length limit
                const emptyCount = answers.filter(function (a) { return a === ""; }).length;
                if (emptyCount > 0) {
                    alert("Please answer all questions before submitting.");
                    return;
                }

                const tooLong = answers.find(function (a) { return a.length > 5000; });
                if (tooLong) {
                    alert("An answer exceeds the 5000 character limit. Please shorten it and try again.");
                    return;
                }

                isSubmitting = true;
                setButtonLoading(interviewSubmitBtn, true,
                    interviewSubmitBtn.querySelector(".btn-text"),
                    interviewSubmitBtn.querySelector(".btn-loading")
                );

                // Use timeout matching backend evaluation: 30s quick / 120s full, plus 15s margin
                const submissionTimeout = session.mode === "quick" ? 45000 : 135000;

                try {
                    const feedback = await apiRequest(`/interview/${session.id}/answer`, {
                        method: "POST",
                        timeout: submissionTimeout,
                        body: JSON.stringify({ answers })
                    });

                    // Render feedback in modal
                    renderFeedback(feedback);
                    openInterviewFeedbackModal();

                    // Reset state - session is now completed
                    session = null;
                    questions = [];

                } catch (error) {
                    console.error("Submit answers error:", error);

                    // Determine if this is a recoverable error: either backend explicitly says
                    // "Session already completed" (double-submit), OR the request was aborted
                    // (frontend timeout fired but backend may have succeeded in background).
                    const isAbortError = error instanceof DOMException && error.name === "AbortError";
                    const isAlreadyCompleted = error.message && error.message.includes("Session already completed");

                    if (isAbortError || isAlreadyCompleted) {
                        try {
                            const completedSession = await apiRequest(`/interview/${session.id}`, {
                                method: "GET",
                                redirectIfMissing: false
                            });
                            if (completedSession && completedSession.feedback) {
                                renderFeedback({
                                    score: completedSession.score,
                                    feedback: completedSession.feedback,
                                    weak_areas: completedSession.weak_areas || [],
                                    recommendations: completedSession.recommendations || []
                                });
                                openInterviewFeedbackModal();
                                session = null;
                                questions = [];
                            } else if (isAlreadyCompleted) {
                                alert("Session completed but feedback unavailable. Check history to review.");
                                session = null;
                                questions = [];
                            } else {
                                // Aborted but session not yet completed - let user retry
                                alert("The request timed out. Your answers may still be processing. Please try submitting again in a moment.");
                            }
                        } catch (fetchError) {
                            console.error("Failed to fetch completed session:", fetchError);
                            if (isAlreadyCompleted) {
                                alert("Session completed but feedback unavailable. Check history to review.");
                                session = null;
                                questions = [];
                            } else {
                                alert("The request timed out. Your answers may still be processing. Please try submitting again in a moment.");
                            }
                        }
                    } else {
                        alert("Failed to submit answers: " + escapeHTML(describeRequestError(error, "Unknown error")));
                    }
                } finally {
                    isSubmitting = false;
                    setButtonLoading(interviewSubmitBtn, false,
                        interviewSubmitBtn.querySelector(".btn-text"),
                        interviewSubmitBtn.querySelector(".btn-loading")
                    );
                }
            }

            function isValidHttpUrl(url) {
                try {
                    const u = new URL(url);
                    return u.protocol === "http:" || u.protocol === "https:";
                } catch (_) {
                    return false;
                }
            }

            function renderFeedback(feedback) {
                if (!interviewFeedbackBody) return;

                const categoryLabels = {
                    technical: "Technical",
                    behavioral: "Behavioral",
                    project: "Project-Based"
                };

                const feedbackHtml = `
                    <div class="interview-feedback-overall">
                        <span class="interview-feedback-score">${Math.round(feedback.score)}%</span>
                        <span class="interview-feedback-label">Overall Score</span>
                    </div>

                    <section class="interview-feedback-categories">
                        ${Object.entries(feedback.feedback).map(function (_ref) {
                            var cat = _ref[0];
                            var data = _ref[1];
                            return `
                                <article class="interview-feedback-category">
                                    <header>
                                        <h4>${escapeHTML(categoryLabels[cat] || cat)}</h4>
                                        <span class="interview-category-score">${data.score}%</span>
                                    </header>
                                    <div class="interview-feedback-strengths">
                                        <strong>Strengths:</strong>
                                        <ul>
                                            ${data.strengths.map(function (s) { return "<li>" + escapeHTML(s) + "</li>"; }).join("") || "<li>—</li>"}
                                        </ul>
                                    </div>
                                    <div class="interview-feedback-gaps">
                                        <strong>Areas for Improvement:</strong>
                                        <ul>
                                            ${data.gaps.map(function (g) { return "<li>" + escapeHTML(g) + "</li>"; }).join("") || "<li>—</li>"}
                                        </ul>
                                    </div>
                                </article>
                            `;
                        }).join("")}
                    </section>

                    ${feedback.weak_areas.length ? `
                        <section class="interview-feedback-weak-areas">
                            <h4>Weak Areas</h4>
                            <ul>
                                ${feedback.weak_areas.map(function (w) { return "<li>" + escapeHTML(w) + "</li>"; }).join("")}
                            </ul>
                        </section>
                    ` : ""}

                    ${feedback.recommendations.length ? `
                        <section class="interview-feedback-recommendations">
                            <h4>Recommended Next Steps</h4>
                            <ul>
                                ${feedback.recommendations.map(function (r) {
                                    return `
                                        <li>
                                            <strong>${escapeHTML(r.area)}:</strong> ${escapeHTML(r.action)}
                                            ${r.resources && r.resources.length ? `
                                                <ul class="interview-feedback-resources">
                                                    ${r.resources.filter(isValidHttpUrl).map(function (res) { return "<li><a href=\"" + escapeHTML(res) + "\" target=\"_blank\" rel=\"noopener\">" + escapeHTML(res) + "</a></li>"; }).join("")}
                                                </ul>
                                            ` : ""}
                                        </li>
                                    `;
                                }).join("")}
                            </ul>
                        </section>
                    ` : ""}
                `;

                interviewFeedbackBody.innerHTML = feedbackHtml;
            }

            async function generateSession(event) {
                if (event) event.preventDefault();

                hideError(interviewSetupError);
                setButtonLoading(interviewGenerateBtn, true,
                    interviewGenerateBtn.querySelector(".btn-text"),
                    interviewGenerateBtn.querySelector(".btn-loading")
                );

                const mode = interviewModeInput.value;
                const targetRole = interviewTargetRoleInput.value.trim() || null;
                const resumeId = interviewResumeInput.value || null;

                // Use appropriate timeout based on mode: 30s for quick (5q), 90s for full (15q)
                // Add 15s margin for quick, 30s for full to account for network overhead
                const generationTimeout = mode === "quick" ? 45000 : 120000;

                try {
                    const data = await apiRequest("/interview/generate", {
                        method: "POST",
                        timeout: generationTimeout,
                        body: JSON.stringify({ mode, target_role: targetRole, resume_id: resumeId })
                    });

                    if (!data || !data.questions) {
                        throw new Error("Invalid response from server");
                    }

                    session = data;
                    questions = data.questions;

                    // Switch to questions panel
                    interviewSetupForm.classList.add("hidden");
                    interviewQuestionsPanel.classList.remove("hidden");

                    renderQuestions();

                } catch (error) {
                    console.error("Generate session error:", error);
                    showError(interviewSetupError, escapeHTML(describeRequestError(error, "Failed to generate interview session.")));
                } finally {
                    setButtonLoading(interviewGenerateBtn, false,
                        interviewGenerateBtn.querySelector(".btn-text"),
                        interviewGenerateBtn.querySelector(".btn-loading")
                    );
                }
            }

            async function loadHistory() {
                if (!interviewHistoryList) return;

                const thisLoadId = ++historyLoadId;

                interviewHistoryLoading.classList.remove("hidden");
                interviewHistoryEmpty.classList.add("hidden");
                interviewHistoryError.classList.add("hidden");
                interviewHistoryList.innerHTML = "";

                try {
                    const accessToken = await getAccessToken(false);
                    if (!accessToken) {
                        if (thisLoadId !== historyLoadId) return;
                        interviewHistoryLoading.classList.add("hidden");
                        return;
                    }

                    const history = await apiRequest("/interview/history", {}, false);
                    if (thisLoadId !== historyLoadId) return;

                    if (!history || !history.length) {
                        interviewHistoryEmpty.classList.remove("hidden");
                        return;
                    }

                    interviewHistoryList.innerHTML = history.map(function (item) {
                        const date = new Date(item.created_at).toLocaleDateString(undefined, {
                            day: "numeric",
                            month: "short",
                            year: "numeric"
                        });
                        const scoreDisplay = item.score !== null && item.score !== undefined
                            ? `${item.score.toFixed(1)}%`
                            : "—";

                        return `
                            <article class="interview-history-card" data-id="${escapeHTML(item.id)}">
                                <header>
                                    <span class="interview-history-mode">${escapeHTML(item.mode === "quick" ? "Quick Practice" : "Full Mock Interview")}</span>
                                    <span class="interview-history-date">${date}</span>
                                </header>
                                <div class="interview-history-main">
                                    <h4>${escapeHTML(item.target_role || "General Interview")}</h4>
                                    <span class="interview-history-score">${scoreDisplay}</span>
                                </div>
                                <footer>
                                    <button type="button" class="interview-history-delete" data-id="${escapeHTML(item.id)}" aria-label="Delete session">Delete</button>
                                </footer>
                            </article>
                        `;
                    }).join("");

                    if (thisLoadId !== historyLoadId) return;

                    // Add click handlers for review (card click) and delete
                    interviewHistoryList.querySelectorAll(".interview-history-card").forEach(function (card) {
                        card.addEventListener("click", function (e) {
                            if (e.target.closest(".interview-history-delete")) return;
                            interviewStudio.openReview(card.dataset.id);
                        });
                    });

                    // Add delete handlers
                    interviewHistoryList.querySelectorAll(".interview-history-delete").forEach(function (btn) {
                        btn.addEventListener("click", function (e) {
                            e.stopPropagation();
                            interviewStudio.deleteSession(btn.dataset.id);
                        });
                    });

                } catch (error) {
                    if (thisLoadId !== historyLoadId) return;
                    console.error("Load history error:", error);
                    interviewHistoryError.textContent = escapeHTML(describeRequestError(error, "Failed to load history."));
                    interviewHistoryError.classList.remove("hidden");
                } finally {
                    if (thisLoadId !== historyLoadId) return;
                    interviewHistoryLoading.classList.add("hidden");
                }
            }

            async function deleteSession(sessionId) {
                if (!confirm("Delete this interview session?")) return;

                try {
                    await apiRequest(`/interview/${sessionId}`, { method: "DELETE" });
                    await loadHistory();

                    // The Delete button went away with the card it lived
                    // in, so focus goes to the next session's button
                    // instead of falling back to the page body.
                    const nextCard =
                        interviewHistoryList &&
                        interviewHistoryList.querySelector(
                            ".interview-history-card"
                        );
                    const nextTarget = nextCard
                        ? nextCard.querySelector(".interview-history-delete") ||
                          nextCard
                        : null;
                    if (nextTarget && nextTarget.focus) {
                        nextTarget.focus({ preventScroll: true });
                    }
                } catch (error) {
                    console.error("Delete session error:", error);
                    interviewHistoryError.textContent = escapeHTML(describeRequestError(error, "Failed to delete session."));
                    interviewHistoryError.classList.remove("hidden");
                }
            }
            // =================================================
            // CUSTOM SELECT DROPDOWN HELPERS
            // =================================================

            const populateCustomOptions = function (optionsList, options, selectedValue) {
                if (!optionsList) return;
                optionsList.innerHTML = "";
                options.forEach(function (opt) {
                    const li = document.createElement("li");
                    li.className = "custom-select-option";
                    li.setAttribute("role", "option");
                    li.setAttribute("tabindex", "-1");
                    li.setAttribute("data-value", opt.value);
                    li.textContent = opt.label;
                    if (opt.value === selectedValue) {
                        li.setAttribute("aria-selected", "true");
                    }
                    optionsList.appendChild(li);
                });
            };

            const initCustomSelect = function (container, trigger, optionsList, hiddenInput, initialOptions) {
                if (!container || !trigger || !optionsList || !hiddenInput) return;

                // Populate initial options
                populateCustomOptions(optionsList, initialOptions, hiddenInput.value);

                // Click trigger to toggle
                trigger.addEventListener("click", function (e) {
                    e.stopPropagation();
                    toggleCustomSelect(container, trigger, optionsList);
                });

                // Click outside to close
                document.addEventListener("click", function (e) {
                    if (!container.contains(e.target)) {
                        closeCustomSelect(container, trigger, optionsList);
                    }
                });

                // Keyboard navigation on trigger
                trigger.addEventListener("keydown", function (e) {
                    handleCustomSelectKeydown(e, container, trigger, optionsList, hiddenInput);
                });

                // Keyboard navigation on options list
                optionsList.addEventListener("keydown", function (e) {
                    handleOptionsKeydown(e, container, trigger, optionsList, hiddenInput);
                });

                // Click option to select
                optionsList.addEventListener("click", function (e) {
                    const option = e.target.closest(".custom-select-option");
                    if (option) {
                        selectCustomOption(container, trigger, optionsList, hiddenInput, option);
                    }
                });
            };

            const toggleCustomSelect = function (container, trigger, optionsList) {
                const isOpen = container.getAttribute("aria-expanded") === "true";
                if (isOpen) {
                    closeCustomSelect(container, trigger, optionsList);
                } else {
                    openCustomSelect(container, trigger, optionsList);
                }
            };

            const openCustomSelect = function (container, trigger, optionsList) {
                container.setAttribute("aria-expanded", "true");
                trigger.setAttribute("aria-expanded", "true");
                optionsList.removeAttribute("hidden");
                // Focus first option or selected option
                const selectedOption = optionsList.querySelector('[aria-selected="true"]') || optionsList.querySelector(".custom-select-option");
                if (selectedOption) {
                    selectedOption.focus();
                }
            };

            const closeCustomSelect = function (container, trigger, optionsList) {
                container.setAttribute("aria-expanded", "false");
                trigger.setAttribute("aria-expanded", "false");
                optionsList.setAttribute("hidden", "");
            };

            const selectCustomOption = function (container, trigger, optionsList, hiddenInput, option) {
                const value = option.getAttribute("data-value");
                const label = option.textContent;

                hiddenInput.value = value;
                trigger.querySelector(".custom-select-value").textContent = label;

                // Update aria-selected on all options
                optionsList.querySelectorAll(".custom-select-option").forEach(function (opt) {
                    opt.setAttribute("aria-selected", opt === option ? "true" : "false");
                });

                closeCustomSelect(container, trigger, optionsList);
                trigger.focus();

                // Trigger change event for form validation
                hiddenInput.dispatchEvent(new Event("change", { bubbles: true }));
            };

            const handleCustomSelectKeydown = function (e, container, trigger, optionsList, hiddenInput) {
                const isOpen = container.getAttribute("aria-expanded") === "true";

                switch (e.key) {
                    case "Enter":
                    case " ":
                        e.preventDefault();
                        toggleCustomSelect(container, trigger, optionsList);
                        break;
                    case "Escape":
                        if (isOpen) {
                            e.preventDefault();
                            closeCustomSelect(container, trigger, optionsList);
                            trigger.focus();
                        }
                        break;
                    case "ArrowDown":
                        e.preventDefault();
                        if (!isOpen) {
                            openCustomSelect(container, trigger, optionsList);
                        } else {
                            focusNextOption(optionsList, 1);
                        }
                        break;
                    case "ArrowUp":
                        e.preventDefault();
                        if (isOpen) {
                            focusNextOption(optionsList, -1);
                        }
                        break;
                }
            };

            const handleOptionsKeydown = function (e, container, trigger, optionsList, hiddenInput) {
                switch (e.key) {
                    case "Enter":
                    case " ":
                        e.preventDefault();
                        const focusedOption = optionsList.querySelector(".custom-select-option:focus");
                        if (focusedOption) {
                            selectCustomOption(container, trigger, optionsList, hiddenInput, focusedOption);
                        }
                        break;
                    case "Escape":
                        e.preventDefault();
                        closeCustomSelect(container, trigger, optionsList);
                        trigger.focus();
                        break;
                    case "ArrowDown":
                        e.preventDefault();
                        focusNextOption(optionsList, 1);
                        break;
                    case "ArrowUp":
                        e.preventDefault();
                        focusNextOption(optionsList, -1);
                        break;
                    case "Tab":
                        closeCustomSelect(container, trigger, optionsList);
                        break;
                }
            };

            const focusNextOption = function (optionsList, direction) {
                const options = Array.from(optionsList.querySelectorAll(".custom-select-option"));
                const currentIndex = options.findIndex(function (opt) { return opt === document.activeElement; });
                let nextIndex = currentIndex + direction;
                if (nextIndex < 0) nextIndex = options.length - 1;
                if (nextIndex >= options.length) nextIndex = 0;
                options[nextIndex].focus();
            };

            // Initialize custom dropdowns
            initCustomSelect(interviewModeSelectEl, interviewModeTrigger, interviewModeOptions, interviewModeInput, [
                { value: "quick", label: "Quick Practice — 5 questions" },
                { value: "full", label: "Full Mock Interview — 15 questions" }
            ]);
            initCustomSelect(interviewResumeSelectEl, interviewResumeTrigger, interviewResumeOptions, interviewResumeInput, []);

            // =================================================
            // EVENT LISTENERS
            // =================================================
            if (interviewSetupForm) {
                interviewSetupForm.addEventListener("submit", generateSession);
            }
            if (interviewForm) {
                interviewForm.addEventListener("submit", submitAnswers);
                // The progress line was written once, when the questions
                // rendered, and never again: it sat at "Question 1 of 5"
                // over an empty bar while the reader answered all five. The
                // cards are re-rendered for every session, so the listener
                // sits on the form, which is not.
                interviewForm.addEventListener("input", updateProgress);
            }
            if (interviewRestartBtn) {
                interviewRestartBtn.addEventListener("click", function () {
                    session = null;
                    questions = [];
                    interviewQuestionList.innerHTML = "";
                    interviewQuestionsPanel.classList.add("hidden");
                    interviewSetupForm.classList.remove("hidden");
                    interviewSetupForm.reset();
                });
            }
            if (interviewModalClose) {
                interviewModalClose.addEventListener("click", function () {
                    closeInterviewFeedbackModal();
                });
            }
            if (interviewFeedbackModal) {
                interviewFeedbackModal.addEventListener("click", function (event) {
                    if (event.target === interviewFeedbackModal) {
                        closeInterviewFeedbackModal();
                    }
                });
            }
            if (interviewReviewBack) {
                interviewReviewBack.addEventListener("click", closeReview);
            }

            // =================================================
            // SESSION REVIEW FUNCTIONS
            // =================================================

            async function openReview(sessionId) {
                try {
                    interviewReviewBody.innerHTML = '<div class="interview-loading"><div class="loading-orbit-small"></div><p>Loading session...</p></div>';
                    interviewReview.classList.remove("hidden");
                    interviewHistory.classList.add("hidden");

                    const accessToken = await getAccessToken(false);
                    if (!accessToken) return;

                    const sessionData = await apiRequest(`/interview/${sessionId}`, {}, false);
                    renderReview(sessionData);
                } catch (error) {
                    console.error("Open review error:", error);
                    interviewReviewBody.innerHTML = `<div class="interview-error">${escapeHTML(describeRequestError(error, "Failed to load session."))}</div>`;
                }
            }

            function closeReview() {
                interviewReview.classList.add("hidden");
                interviewHistory.classList.remove("hidden");
            }

            function renderReview(session) {
                const date = new Date(session.completed_at || session.created_at).toLocaleDateString(undefined, {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                });
                const time = new Date(session.completed_at || session.created_at).toLocaleTimeString(undefined, {
                    hour: "2-digit",
                    minute: "2-digit"
                });

                const modeLabel = session.mode === "quick" ? "Quick Practice" : "Full Mock Interview";
                const scoreDisplay = session.score !== null && session.score !== undefined
                    ? `${session.score.toFixed(1)}%`
                    : "—";

                let html = `
                    <div class="interview-review-meta">
                        <div class="interview-review-meta-item">
                            <span class="interview-review-meta-label">Mode</span>
                            <span class="interview-review-meta-value">${escapeHTML(modeLabel)}</span>
                        </div>
                        <div class="interview-review-meta-item">
                            <span class="interview-review-meta-label">Target Role</span>
                            <span class="interview-review-meta-value">${escapeHTML(session.target_role || "General Interview")}</span>
                        </div>
                        <div class="interview-review-meta-item">
                            <span class="interview-review-meta-label">Completed</span>
                            <span class="interview-review-meta-value">${date} at ${time}</span>
                        </div>
                        <div class="interview-review-score">${scoreDisplay}</div>
                    </div>
                `;

                if (session.questions && session.questions.length) {
                    html += `
                        <section class="interview-review-section">
                            <h4 class="interview-review-section-title">Questions & Answers</h4>
                            <div class="interview-review-qa">
                    `;
                    session.questions.forEach(function (q, idx) {
                        const answer = session.answers && session.answers[idx] ? session.answers[idx] : "";
                        const typeClass = q.type ? `interview-review-qa-type ${q.type}` : "";
                        html += `
                            <article class="interview-review-qa-item">
                                <header class="interview-review-qa-header">
                                    <span class="interview-review-qa-type ${escapeHTML(q.type || "")}">${escapeHTML(q.type ? q.type.charAt(0).toUpperCase() + q.type.slice(1) : "Question")}</span>
                                    <span class="interview-review-qa-number">Q${idx + 1}</span>
                                </header>
                                <p class="interview-review-qa-question">${escapeHTML(q.text || "")}</p>
                                <p class="interview-review-qa-answer ${answer ? "" : "empty"}">${answer ? escapeHTML(answer) : "No answer provided"}</p>
                            </article>
                        `;
                    });
                    html += `
                            </div>
                        </section>
                    `;
                }

                if (session.feedback) {
                    html += `
                        <section class="interview-review-section">
                            <h4 class="interview-review-section-title">Feedback by Category</h4>
                            <div class="interview-review-feedback-categories">
                    `;
                    ["technical", "behavioral", "project"].forEach(function (cat) {
                        const catData = session.feedback[cat];
                        if (catData) {
                            html += `
                                <article class="interview-review-feedback-category">
                                    <header class="interview-review-feedback-category-header">
                                        <span class="interview-review-feedback-category-name">${cat}</span>
                                        <span class="interview-review-feedback-category-score">${escapeHTML(Number(catData.score))}%</span>
                                    </header>
                                    ${catData.strengths && catData.strengths.length ? `
                                        <div class="interview-review-feedback-list">
                                            <span class="interview-review-feedback-label">Strengths</span>
                                            <ul>${catData.strengths.map(function (s) { return `<li>${escapeHTML(s)}</li>`; }).join("")}</ul>
                                        </div>
                                    ` : ""}
                                    ${catData.gaps && catData.gaps.length ? `
                                        <div class="interview-review-feedback-list">
                                            <span class="interview-review-feedback-label">Gaps</span>
                                            <ul>${catData.gaps.map(function (g) { return `<li>${escapeHTML(g)}</li>`; }).join("")}</ul>
                                        </div>
                                    ` : ""}
                                </article>
                            `;
                        }
                    });
                    html += `
                            </div>
                        </section>
                    `;
                }

                if (session.weak_areas && session.weak_areas.length) {
                    html += `
                        <section class="interview-review-section">
                            <h4 class="interview-review-section-title">Weak Areas</h4>
                            <div class="interview-review-weak-areas">
                                <ul>${session.weak_areas.map(function (w) { return `<li>${escapeHTML(w)}</li>`; }).join("")}</ul>
                            </div>
                        </section>
                    `;
                }

                if (session.recommendations && session.recommendations.length) {
                    html += `
                        <section class="interview-review-section">
                            <h4 class="interview-review-section-title">Recommendations</h4>
                            <div class="interview-review-recommendations">
                    `;
                    session.recommendations.forEach(function (rec) {
                        html += `
                            <article class="interview-review-recommendation">
                                <header class="interview-review-recommendation-header">
                                    <span class="interview-review-recommendation-area">${escapeHTML(rec.area || "")}</span>
                                </header>
                                <p class="interview-review-recommendation-action">${escapeHTML(rec.action || "")}</p>
                                ${rec.resources && rec.resources.length ? `
                                    <ul class="interview-review-recommendation-resources">
                                        ${rec.resources.map(function (r) {
                                            const url = isValidHttpUrl(r) ? r : "#";
                                            return `<li><a href="${escapeHTML(url)}" target="_blank" rel="noopener">${escapeHTML(r)}</a></li>`;
                                        }).join("")}
                                    </ul>
                                ` : ""}
                            </article>
                        `;
                    });
                    html += `
                            </div>
                        </section>
                    `;
                }

                interviewReviewBody.innerHTML = html;
            }

            return {
                generateSession,
                loadResumesIntoSelector,
                loadHistory,
                deleteSession,
                openReview,
                closeReview,
                resetPanels,
                hasUnsavedAnswers,
                // State accessors for future checkpoints
                getSession: function () { return session; },
                getQuestions: function () { return questions; }
            };
        })();

initResumeBuilder();
    }
);


// =========================================================
// HERO ENTRANCE (locked 2026-11-13): split the headline into
// word spans so the CSS word-rise animation can stagger them.
// Words come from the markup, so copy changes need no JS edit.
// Reduced-motion users see the final state via the CSS block.
// =========================================================
document.addEventListener("DOMContentLoaded", function () {
    const heroTitle = document.querySelector(".hero h1");
    if (!heroTitle) return;

    const lines = heroTitle.innerHTML.split(/<br\s*\/?>/i);
    heroTitle.innerHTML = lines
        .map(function (line) {
            return line
                .trim()
                .split(/\s+/)
                .filter(Boolean)
                .map(function (word) {
                    return '<span class="w">' + word + "</span>";
                })
                .join(" ");
        })
        .join("<br>");

    heroTitle.querySelectorAll(".w").forEach(function (span, i) {
        span.style.animationDelay = (0.12 * i).toFixed(2) + "s";
    });
});

/* The header has no surface of its own, so the logo row fades out as
   the page scrolls instead of sitting on top of whatever passes under
   it: gone by the time content reaches the wordmark, back at the top.
   One number drives it - --cg-head-fade, 0 at the top and 1 after
   HEAD_FADE_PX - and CSS turns that into the row's opacity. The state
   is read from a sentinel at the top of the document plus the scroll
   handlers below, so it is correct on load, after a restored scroll,
   on resize and after a view change, not only when the user scrolls. */
(function () {
    const header = document.querySelector(".navbar");
    if (!header) {
        return;
    }

    const HEAD_FADE_PX = 40;
    const root = document.documentElement;

    function setFade() {
        const y = window.scrollY || window.pageYOffset || 0;
        const t = Math.min(1, Math.max(0, y / HEAD_FADE_PX));
        root.style.setProperty("--cg-head-fade", t.toFixed(3));
        // Once the logo row has faded out it is invisible, so it
        // stops taking taps: the band under the docked capsule
        // belongs to the page then.
        header.classList.toggle("cg-head-gone", t >= 0.999);
    }

    const sentinel = document.createElement("div");
    sentinel.setAttribute("aria-hidden", "true");
    sentinel.style.cssText =
        "position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none;";
    document.body.appendChild(sentinel);

    function setState(scrolled) {
        header.classList.toggle("cg-header-scrolled", scrolled);
    }

    if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
            setState(!entries[0].isIntersecting);
        }).observe(sentinel);
    }

    // How far the capsule has to travel to sit DOCK_GAP from the top
    // edge: its resting offset inside the header, less that gap. Read
    // with the fade forced to 0, so the measurement is the resting
    // layout and cannot feed on itself.
    const capsuleWrap =
        document.querySelector(".primary-nav-scroll") ||
        document.querySelector(".primary-nav");
    const navInner = document.querySelector(".nav-inner");
    const DOCK_GAP = 4;

    function setRise() {
        if (!capsuleWrap || !navInner) {
            return;
        }
        if (window.innerWidth > 700) {
            root.style.setProperty("--cg-nav-rise", "0px");
            return;
        }
        const wasFade = root.style.getPropertyValue("--cg-head-fade");
        root.style.setProperty("--cg-head-fade", "0");
        const rise =
            capsuleWrap.getBoundingClientRect().top -
            navInner.getBoundingClientRect().top -
            DOCK_GAP;
        root.style.setProperty(
            "--cg-nav-rise",
            Math.max(0, rise).toFixed(1) + "px"
        );
        if (wasFade) {
            root.style.setProperty("--cg-head-fade", wasFade);
        } else {
            setFade();
        }
    }

    function check() {
        setState((window.scrollY || window.pageYOffset || 0) > 4);
        setFade();
    }

    check();
    setRise();
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(setRise);
    }
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", function () {
        check();
        setRise();
    });
    window.addEventListener("load", function () {
        check();
        setRise();
    });
    window.addEventListener("pageshow", check);
    window.addEventListener("popstate", check);
    document.addEventListener("click", function () {
        requestAnimationFrame(check);
        setTimeout(check, 120);
    }, true);
})();

/* The section heroes carry one button each. It drives the control
   that section already has instead of a second copy of the flow. */
(function () {
    function wire(heroId, targetId) {
        const hero = document.getElementById(heroId);
        const target = document.getElementById(targetId);
        if (!hero || !target) return;
        hero.addEventListener("click", function (event) {
            event.preventDefault();
            target.click();
            target.scrollIntoView({ block: "center", behavior: "smooth" });
        });
    }
    wire("hero-quick-practice", "interview-generate-btn");

    // The Resume Builder band carries the button the concept frame had.
    // It forwards to the panel's own New Resume control rather than
    // reimplementing the action.
    wire("hero-new-resume", "create-resume-btn");
})();
