/* =========================================================
   CAREERGAP MOTION LAYER
   Each behaviour below is attached to a control that already
   exists and reads its real state. Nothing here invents a
   demo: if the control is busy, open, or being deleted, the
   motion is the state showing itself.
========================================================= */

(function () {
    "use strict";

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    function prefersReduced() {
        return reduceMotion.matches;
    }

    /* -----------------------------------------------------
       1. SQUASH PRESS
       Attached to icon buttons and switches. The class is
       added on press and removed on release, so the spring
       back happens from wherever the press ended.
    ----------------------------------------------------- */

    function bindSquash(element) {
        if (!element || element.dataset.squashBound === "true") {
            return;
        }
        element.dataset.squashBound = "true";
        element.setAttribute("data-squash", "");

        var release = function () {
            element.classList.remove("is-squashing");
        };

        element.addEventListener("pointerdown", function () {
            if (prefersReduced()) {
                return;
            }
            element.classList.add("is-squashing");
        });

        element.addEventListener("pointerup", release);
        element.addEventListener("pointercancel", release);
        element.addEventListener("pointerleave", release);

        element.addEventListener("keydown", function (event) {
            if (prefersReduced()) {
                return;
            }
            if (event.key === " " || event.key === "Enter") {
                element.classList.add("is-squashing");
            }
        });

        element.addEventListener("keyup", function (event) {
            if (event.key === " " || event.key === "Enter") {
                release();
            }
        });

        element.addEventListener("blur", release);
    }

    /* The switch keeps its own squash class so its knob can
       stretch while the track compresses. */
    function bindSwitchSquash(element) {
        if (!element || element.dataset.squashBound === "true") {
            return;
        }
        element.dataset.squashBound = "true";

        var release = function () {
            element.classList.remove("is-squashing");
        };

        element.addEventListener("pointerdown", function () {
            if (prefersReduced()) {
                return;
            }
            element.classList.add("is-squashing");
        });
        element.addEventListener("pointerup", release);
        element.addEventListener("pointercancel", release);
        element.addEventListener("pointerleave", release);
        element.addEventListener("blur", release);
    }

    /* -----------------------------------------------------
       2. HOLD TO CONFIRM
       The gesture is the confirmation: press and keep
       holding, the fill crosses the button, and only then
       does the real click fire. Letting go early drains the
       fill and shows what the gesture needs.
    ----------------------------------------------------- */

    var HOLD_PASSED = "holdPassed";

    function prepareHoldButton(button, hint) {
        if (!button || button.dataset.holdPrepared === "true") {
            return;
        }
        button.dataset.holdPrepared = "true";

        var original = button.innerHTML;
        button.innerHTML =
            '<span class="cg-hold-fill" aria-hidden="true"></span>' +
            '<span class="cg-hold-label">' + original + "</span>";
        button.classList.add("cg-hold");
        button.setAttribute("aria-label", hint);
        button.setAttribute("title", hint);

        var label = button.querySelector(".cg-hold-label");
        var originalLabel = label ? label.innerHTML : original;
        var frame = null;
        var startedAt = 0;
        var running = false;
        var hintTimer = null;

        function paint(value) {
            button.style.setProperty("--cg-hold", String(value));
        }

        function stop() {
            if (frame) {
                cancelAnimationFrame(frame);
                frame = null;
            }
        }

        function restoreLabel() {
            if (label) {
                label.innerHTML = originalLabel;
            }
        }

        function showHint() {
            if (!label) {
                return;
            }
            label.textContent = hint;
            if (hintTimer) {
                clearTimeout(hintTimer);
            }
            hintTimer = window.setTimeout(restoreLabel, 1200);
        }

        function cancel(showHintAfter) {
            if (!running) {
                return;
            }
            running = false;
            stop();
            button.classList.remove("is-holding");
            button.style.transition = "--cg-hold 0.18s ease";
            paint(0);
            window.setTimeout(function () {
                button.style.transition = "";
            }, 200);
            if (showHintAfter) {
                showHint();
            }
        }

        function complete() {
            if (!running) {
                return;
            }
            running = false;
            stop();
            button.classList.remove("is-holding");
            paint(1);
            button.dataset[HOLD_PASSED] = "1";
            window.setTimeout(function () {
                paint(0);
                restoreLabel();
            }, 220);
            // The button's own handler is the real work; this click is
            // the same click a pointer would have produced.
            button.click();
        }

        function tick(now) {
            var progress = Math.min(1, (now - startedAt) / 620);
            paint(progress);
            if (progress >= 1) {
                complete();
                return;
            }
            frame = requestAnimationFrame(tick);
        }

        function begin() {
            if (running) {
                return;
            }
            running = true;
            button.classList.add("is-holding");
            paint(0);
            startedAt = performance.now();
            if (prefersReduced()) {
                // Nothing to watch travel; one press is the gesture.
                window.setTimeout(function () {
                    if (running) {
                        complete();
                    }
                }, 260);
                return;
            }
            frame = requestAnimationFrame(tick);
        }

        button.addEventListener("pointerdown", function (event) {
            if (event.button !== 0) {
                return;
            }
            event.preventDefault();
            begin();
        });

        button.addEventListener("pointerup", function () {
            if (running) {
                cancel(true);
            }
        });

        button.addEventListener("pointerleave", function () {
            if (running) {
                cancel(true);
            }
        });

        button.addEventListener("pointercancel", function () {
            if (running) {
                cancel(false);
            }
        });

        button.addEventListener("keydown", function (event) {
            if (event.key !== " " && event.key !== "Enter") {
                return;
            }
            // The hold replaces the default press-and-release click.
            event.preventDefault();
            if (event.repeat) {
                return;
            }
            begin();
        });

        button.addEventListener("keyup", function (event) {
            if (event.key === " " || event.key === "Enter") {
                if (running) {
                    cancel(true);
                }
            }
        });

        button.addEventListener("blur", function () {
            if (running) {
                cancel(false);
            }
        });

        button.cgShowHoldHint = showHint;
    }

    /* A click that the hold did not produce must never reach a
       destructive handler. This sits on the document in the capture
       phase, so it runs before the button's own listener. */
    document.addEventListener("click", function (event) {
        var button = event.target && event.target.closest
            ? event.target.closest("[data-hold-prepared]")
            : null;
        if (!button) {
            return;
        }
        if (button.dataset[HOLD_PASSED] === "1") {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        if (button.cgShowHoldHint) {
            button.cgShowHoldHint();
        }
    }, true);

    /* Reads and clears the completed-hold flag. The destructive
       handler calls this first; anything else means the user has
       not finished the gesture. */
    function holdPassed(button) {
        if (!button) {
            return false;
        }
        var passed = button.dataset[HOLD_PASSED] === "1";
        delete button.dataset[HOLD_PASSED];
        return passed;
    }

    window.careerGapHoldPassed = holdPassed;
    window.careerGapPrepareHold = prepareHoldButton;

    /* -----------------------------------------------------
       3. TAB GLIDER
       One pill per tab row. It follows the active tab,
       whether that changed by tap, keyboard or scroll spy.
    ----------------------------------------------------- */

    function setupGlider(host, tabSelector) {
        if (!host || host.dataset.gliderBound === "true") {
            return null;
        }

        var tabs = Array.prototype.slice.call(host.querySelectorAll(tabSelector));
        if (tabs.length < 2) {
            return null;
        }

        host.dataset.gliderBound = "true";
        host.classList.add("cg-glider-host");

        var glider = document.createElement("span");
        glider.className = "cg-glider is-instant";
        glider.setAttribute("aria-hidden", "true");
        host.insertBefore(glider, host.firstChild);

        var current = null;

        function activeTab() {
            for (var i = 0; i < tabs.length; i += 1) {
                if (tabs[i].classList.contains("active")) {
                    return tabs[i];
                }
            }
            return null;
        }

        function place(instant) {
            var tab = activeTab();
            if (!tab) {
                glider.style.opacity = "0";
                return;
            }
            if (instant) {
                glider.classList.add("is-instant");
            }
            glider.style.opacity = "1";
            glider.style.left = tab.offsetLeft + "px";
            glider.style.top = tab.offsetTop + "px";
            glider.style.width = tab.offsetWidth + "px";
            glider.style.height = tab.offsetHeight + "px";
            if (instant) {
                // Read back so the browser keeps the jump, then let
                // the next change animate from here.
                void glider.offsetWidth;
                glider.classList.remove("is-instant");
            }
        }

        place(true);

        tabs.forEach(function (tab) {
            tab.addEventListener("click", function () {
                window.requestAnimationFrame(function () {
                    place(false);
                });
            });
        });

        // Scroll-spy and tab switches both land as a class change on
        // the tab, so one observer covers every path.
        var observer = new MutationObserver(function () {
            place(false);
        });
        tabs.forEach(function (tab) {
            observer.observe(tab, {
                attributes: true,
                attributeFilter: ["class"],
            });
        });

        window.addEventListener("resize", function () {
            place(true);
        });

        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(function () {
                place(true);
            });
        }

        return {
            place: place,
            refresh: function () {
                place(true);
            },
        };
    }

    var gliders = [];

    function refreshGliders() {
        gliders.forEach(function (glider) {
            if (glider) {
                glider.refresh();
            }
        });
    }

    /* -----------------------------------------------------
       4. SKELETON
       The history list's own shape, shown while the request
       is in flight. It is markup only; the list decides when
       to swap it for real rows.
    ----------------------------------------------------- */

    function historySkeleton(count) {
        var rows = "";
        var total = count || 3;
        for (var i = 0; i < total; i += 1) {
            rows +=
                '<article class="analysis-history-item is-skeleton" aria-hidden="true">' +
                '<div class="analysis-history-content">' +
                '<div class="cg-skel cg-skel-line is-title"></div>' +
                '<div class="cg-skel cg-skel-line"></div>' +
                '<div class="cg-skel cg-skel-line is-short"></div>' +
                "</div>" +
                '<div class="analysis-history-side">' +
                '<div class="cg-skel cg-skel-score"></div>' +
                "</div>" +
                "</article>";
        }
        return rows;
    }

    window.careerGapHistorySkeleton = historySkeleton;

    /* -----------------------------------------------------
       5. MAGNETIC CTA
       Fine pointers only. The button leans toward the cursor
       by a few pixels and springs home on leave.
    ----------------------------------------------------- */

    function setupMagnetic(element, strength) {
        if (!element || element.dataset.magneticBound === "true") {
            return;
        }
        element.dataset.magneticBound = "true";
        element.classList.add("cg-magnetic");

        var pull = strength || 6;
        var frame = null;
        var target = { x: 0, y: 0 };

        function apply() {
            frame = null;
            element.style.setProperty("--cg-mag-x", target.x.toFixed(2) + "px");
            element.style.setProperty("--cg-mag-y", target.y.toFixed(2) + "px");
        }

        function schedule() {
            if (!frame) {
                frame = requestAnimationFrame(apply);
            }
        }

        element.addEventListener("pointermove", function (event) {
            if (!finePointer.matches || prefersReduced()) {
                return;
            }
            var rect = element.getBoundingClientRect();
            var dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
            var dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
            target.x = Math.max(-1, Math.min(1, dx)) * pull;
            target.y = Math.max(-1, Math.min(1, dy)) * pull;
            element.classList.add("is-tracking");
            schedule();
        });

        element.addEventListener("pointerleave", function () {
            target.x = 0;
            target.y = 0;
            element.classList.remove("is-tracking");
            schedule();
        });

        element.addEventListener("blur", function () {
            target.x = 0;
            target.y = 0;
            element.classList.remove("is-tracking");
            schedule();
        });
    }

    /* -----------------------------------------------------
       6. VELOCITY TILT
       Cards follow the pointer's offset from their centre.
       The tilt is capped at a few degrees and settles back
       on leave; the rAF chain only exists while moving.
    ----------------------------------------------------- */

    function setupTilt(element, maxDegrees) {
        if (!element || element.dataset.tiltBound === "true") {
            return;
        }
        element.dataset.tiltBound = "true";
        element.classList.add("cg-tilt");

        var max = maxDegrees || 4;
        var frame = null;
        var tilt = { x: 0, y: 0 };

        function apply() {
            frame = null;
            element.style.setProperty("--cg-tilt-x", tilt.x.toFixed(2) + "deg");
            element.style.setProperty("--cg-tilt-y", tilt.y.toFixed(2) + "deg");
        }

        function schedule() {
            if (!frame) {
                frame = requestAnimationFrame(apply);
            }
        }

        element.addEventListener("pointermove", function (event) {
            if (!finePointer.matches || prefersReduced()) {
                return;
            }
            var rect = element.getBoundingClientRect();
            var dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
            var dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
            tilt.y = Math.max(-1, Math.min(1, dx)) * max;
            tilt.x = Math.max(-1, Math.min(1, dy)) * -max;
            element.classList.add("is-tilting");
            schedule();
        });

        element.addEventListener("pointerleave", function () {
            tilt.x = 0;
            tilt.y = 0;
            element.classList.remove("is-tilting");
            schedule();
        });
    }

    function bindTiltIn(root) {
        if (!finePointer.matches) {
            return;
        }
        var cards = (root || document).querySelectorAll(".project-result-card");
        Array.prototype.forEach.call(cards, function (card) {
            setupTilt(card, 4);
        });
    }

    /* -----------------------------------------------------
       7. ORIGIN-AWARE POPOVERS
       A menu grows out of the control that opened it. The
       origin is measured from the trigger's position inside
       the popover, so it works wherever the trigger sits.
    ----------------------------------------------------- */

    function animateFromTrigger(popover, trigger) {
        if (!popover || !trigger || prefersReduced()) {
            return;
        }

        var pop = popover.getBoundingClientRect();
        var origin = trigger.getBoundingClientRect();
        var originX = origin.left + origin.width / 2 - pop.left;
        var originY = origin.top + origin.height / 2 - pop.top;

        originX = Math.max(0, Math.min(pop.width, originX));
        originY = Math.max(0, Math.min(pop.height, originY));

        popover.style.transformOrigin = originX + "px " + originY + "px";

        var items = popover.querySelectorAll(
            ".profile-menu-item, .custom-select-option"
        );

        popover.animate(
            [
                { transform: "scale(0.92)", opacity: 0 },
                { transform: "scale(1)", opacity: 1 },
            ],
            {
                duration: 190,
                easing: "cubic-bezier(0.22, 1.2, 0.36, 1)",
            }
        );

        Array.prototype.slice.call(items, 0, 6).forEach(function (item, index) {
            item.animate(
                [
                    { transform: "translate3d(0, 4px, 0)", opacity: 0 },
                    { transform: "none", opacity: 1 },
                ],
                {
                    duration: 200,
                    delay: 20 + index * 16,
                    easing: "cubic-bezier(0.22, 1.2, 0.36, 1)",
                    fill: "backwards",
                }
            );
        });
    }

    function watchPopover(popover, trigger, isOpen) {
        if (!popover || !trigger) {
            return;
        }
        popover.classList.add("cg-origin-popover");
        var wasOpen = isOpen();

        var observer = new MutationObserver(function () {
            var open = isOpen();
            if (open && !wasOpen) {
                animateFromTrigger(popover, trigger);
            }
            wasOpen = open;
        });

        observer.observe(popover, {
            attributes: true,
            attributeFilter: ["class", "hidden", "style"],
        });
    }

    /* -----------------------------------------------------
       BOOT
    ----------------------------------------------------- */

    function boot() {
        // Squash: the theme toggle and the password eye buttons.
        var themeToggle = document.getElementById("theme-toggle");
        if (themeToggle) {
            bindSquash(themeToggle);
        }

        Array.prototype.forEach.call(
            document.querySelectorAll(".password-toggle"),
            bindSquash
        );

        // Switches.
        Array.prototype.forEach.call(
            document.querySelectorAll(".cg-switch"),
            bindSwitchSquash
        );

        // Gliders.
        var analysisTabs = document.getElementById("analysis-tabs");
        if (analysisTabs) {
            gliders.push(setupGlider(analysisTabs, ".analysis-tab"));
        }

        var subnavTabs = document.querySelector(".analysis-subnav-tabs");
        if (subnavTabs) {
            gliders.push(setupGlider(subnavTabs, ".analysis-subnav-tab"));
        }

        // Hold to confirm: the resume Delete button and the final
        // Delete inside the account-deletion dialog.
        window.careerGapPrepareHold(
            document.getElementById("resume-delete-btn"),
            "Press and hold to delete this resume"
        );
        window.careerGapPrepareHold(
            document.getElementById("delete-confirm"),
            "Press and hold to delete your account"
        );

        // Magnetic primary CTA.
        setupMagnetic(document.getElementById("analyze-button"), 6);

        // Popovers: account menu and the two interview selects.
        var profileMenu = document.getElementById("profile-menu");
        var profileTrigger = document.getElementById("profile-trigger");
        if (profileMenu && profileTrigger) {
            watchPopover(profileMenu, profileTrigger, function () {
                return !profileMenu.classList.contains("hidden");
            });
        }

        Array.prototype.forEach.call(
            document.querySelectorAll(".custom-select"),
            function (container) {
                var trigger = container.querySelector(".custom-select-trigger");
                var options = container.querySelector(".custom-select-options");
                if (!trigger || !options) {
                    return;
                }
                watchPopover(options, trigger, function () {
                    return !options.hasAttribute("hidden");
                });
            }
        );

        // History skeleton handoff: the list shows skeleton rows while
        // the request runs; the first real rows settle it.
        var historyList = document.getElementById("analysis-history-list");
        if (historyList) {
            var historyObserver = new MutationObserver(function () {
                if (!historyList.children.length) {
                    return;
                }
                if (historyList.querySelector(".is-skeleton")) {
                    return;
                }
                historyList.removeAttribute("aria-busy");
                historyList.classList.add("is-settled");
            });
            historyObserver.observe(historyList, { childList: true });
        }

        // Tilt for cards that exist on load.
        bindTiltIn(document);

        // Cards rendered later (analysis results) get the same tilt.
        var results = document.getElementById("results-content");
        if (results) {
            var resultsObserver = new MutationObserver(function () {
                bindTiltIn(results);
            });
            resultsObserver.observe(results, { childList: true });
        }

        // The subnav is revealed after a report renders, which can
        // change the bar's width. Re-measure whenever it appears.
        var subnav = document.getElementById("analysis-subnav");
        if (subnav) {
            var subnavObserver = new MutationObserver(function () {
                refreshGliders();
            });
            subnavObserver.observe(subnav, {
                attributes: true,
                attributeFilter: ["class"],
            });
        }

        window.addEventListener("resize", refreshGliders);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();
