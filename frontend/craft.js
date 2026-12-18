/* =========================================================
   CAREERGAP CRAFT LAYER

   Four motions, each tied to a state:
     state change    the switch (CSS only)
     origin reveal   menus and popovers
     content arrival the history list, only when the wait is real
     progress        a long-running button

   Nothing here animates for effect. If a function below were
   removed, the control would still work - it would simply
   change state without explaining where it came from.
========================================================= */

(function () {
    "use strict";

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function prefersReduced() {
        return reduceMotion.matches;
    }

    /* -----------------------------------------------------
       1. ORIGIN REVEAL
       140ms, scale from 0.96, opacity from 0. The origin is
       measured from the trigger inside the popover, so the
       menu grows out of the control that opened it.
    ----------------------------------------------------- */

    function revealFromTrigger(popover, trigger) {
        if (!popover || !trigger || prefersReduced()) {
            return;
        }

        var box = popover.getBoundingClientRect();
        var origin = trigger.getBoundingClientRect();

        var x = origin.left + origin.width / 2 - box.left;
        var y = origin.top + origin.height / 2 - box.top;

        x = Math.max(0, Math.min(box.width, x));
        y = Math.max(0, Math.min(box.height, y));

        popover.style.transformOrigin = x + "px " + y + "px";

        popover.animate(
            [
                { transform: "scale(0.96)", opacity: 0 },
                { transform: "scale(1)", opacity: 1 },
            ],
            { duration: 140, easing: "cubic-bezier(0.2, 0, 0, 1)" }
        );
    }

    function watchPopover(popover, trigger, isOpen) {
        if (!popover || !trigger) {
            return;
        }

        popover.classList.add("cg-popover");

        var wasOpen = isOpen();

        var observer = new MutationObserver(function () {
            var open = isOpen();
            if (open && !wasOpen) {
                revealFromTrigger(popover, trigger);
            }
            wasOpen = open;
        });

        observer.observe(popover, {
            attributes: true,
            attributeFilter: ["class", "hidden", "style"],
        });
    }

    /* -----------------------------------------------------
       2. CONTENT ARRIVAL
       The history list keeps its layout while it loads, but
       only when the wait is long enough to notice: under
       400ms the list simply fills in. When the skeleton does
       appear, the real rows crossfade in over 200ms.
    ----------------------------------------------------- */

    function skeletonRows(count) {
        var rows = "";
        var total = count || 3;

        for (var i = 0; i < total; i += 1) {
            rows +=
                '<article class="analysis-history-item cg-skeleton-row" aria-hidden="true">' +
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

    function watchHistoryList(list) {
        if (!list || list.dataset.craftWatch === "true") {
            return;
        }
        list.dataset.craftWatch = "true";

        var timer = null;
        var observer = new MutationObserver(function () {
            if (!list.children.length) {
                return;
            }

            // The skeleton itself is not the arrival.
            if (list.querySelector(".cg-skel")) {
                return;
            }

            if (timer) {
                clearTimeout(timer);
                timer = null;
            }

            list.removeAttribute("aria-busy");

            Array.prototype.forEach.call(
                list.querySelectorAll(".analysis-history-item"),
                function (row) {
                    row.classList.add("cg-arrive");
                }
            );
        });

        observer.observe(list, { childList: true });

        // A load started from here: show the skeleton only if the
        // request is still open after 400ms.
        list.cgBeginLoad = function () {
            if (timer) {
                clearTimeout(timer);
            }
            timer = window.setTimeout(function () {
                timer = null;
                if (list.querySelector(".analysis-history-item")) {
                    return;
                }
                list.setAttribute("aria-busy", "true");
                list.innerHTML = skeletonRows(3);
            }, 400);
        };
    }

    /* -----------------------------------------------------
       BOOT
    ----------------------------------------------------- */

    
/* The shelf is only meaningful over the report. The app leaves it
   mounted when you go back to the form, so pin it to the report's
   presence in the viewport. */
function initSubnavGuard() {
    const subnav = document.querySelector('.analysis-subnav');
    if (!subnav || typeof IntersectionObserver !== 'function') {
        return;
    }

    /* The rail belongs to whichever report is on screen: the current
       results or the saved-analysis view. Both are observed, and a
       section that is hidden does not count, so switching to the saved
       view keeps the rail instead of reading the hidden results as
       "scrolled away". */
    const sections = ['results', 'saved-analysis', 'analysis-history']
        .map(function (id) { return document.getElementById(id); })
        .filter(Boolean);

    if (!sections.length) {
        return;
    }

    const onScreen = new Map();
    sections.forEach(function (section) { onScreen.set(section, true); });

    const update = function () {
        const anyVisible = sections.some(function (section) {
            return (
                !section.classList.contains('hidden') &&
                onScreen.get(section)
            );
        });
        subnav.classList.toggle('cg-shelf-off', !anyVisible);
    };

    const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            onScreen.set(entry.target, entry.isIntersecting);
        });
        update();
    }, { threshold: 0 });

    sections.forEach(function (section) { io.observe(section); });
}


/* ---------------------------------------------------------
   SUBNEV PLACEMENT - ONE SWITCH

   He wants the six-button nav as a slim rounded rail on the
   side. The rail sits on the side at and above this width;
   below it the nav goes back to the horizontal strip. Set to
   0 to keep the rail on every screen, or 701 to keep it on
   desktop only. Nothing else decides this.
--------------------------------------------------------- */
var SUBNAV_RAIL_MIN_WIDTH = 0;

/* The rail is icon-led: the label is a span so it can come in
   on hover, focus or press without touching the markup. */
function wrapRailLabels() {
    Array.prototype.forEach.call(
        document.querySelectorAll(".analysis-subnav-tab"),
        function (tab) {
            if (tab.querySelector(".cg-rail-label")) {
                return;
            }
            var label = document.createElement("span");
            label.className = "cg-rail-label";
            label.textContent = tab.textContent.trim();
            tab.textContent = "";
            tab.appendChild(label);
        }
    );
}

function applySubnavLayout() {
    var subnav = document.querySelector(".analysis-subnav");
    if (!subnav) {
        return;
    }
    subnav.dataset.layout =
        window.innerWidth >= SUBNAV_RAIL_MIN_WIDTH ? "side" : "top";
}

var subnavLayoutFrame = 0;
function queueSubnavLayout() {
    window.cancelAnimationFrame(subnavLayoutFrame);
    subnavLayoutFrame = window.requestAnimationFrame(applySubnavLayout);
}

function boot() {
        wrapRailLabels();
        applySubnavLayout();
        window.addEventListener("resize", queueSubnavLayout);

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

        watchHistoryList(document.getElementById("analysis-history-list"));
        initNavIcons();
        initSubnavShelf();
    initSubnavGuard();
    }


    /* -----------------------------------------------------
       5. NAV ICON ANIMATION
       One shot per activation. The class is removed and
       re-added around a reflow so a second click replays it.
       Keyboard activation fires click, so it is covered, and
       the animation is silent under reduced motion (CSS).
    ----------------------------------------------------- */

    function runIconAnimation(button) {
        if (!button || prefersReduced()) {
            return;
        }
        button.classList.remove("cg-icon-run");
        /* Force a reflow so the animation can restart. */
        void button.offsetWidth;
        button.classList.add("cg-icon-run");
    }

    function initNavIcons() {
        var buttons = document.querySelectorAll(
            ".primary-nav .primary-nav-btn[data-view]"
        );

        Array.prototype.forEach.call(buttons, function (button) {
            button.addEventListener("click", function () {
                runIconAnimation(button);
            });

            button.addEventListener("animationend", function (event) {
                if (event.animationName && event.target === button.querySelector(".primary-nav-icon")) {
                    button.classList.remove("cg-icon-run");
                }
            });
        });
    }

    /* -----------------------------------------------------
       6. SUBNAV SHELF
       Six tabs scroll on a phone. When one becomes active it is
       scrolled into view, so the active tab is never the hidden
       one at the edge.
    ----------------------------------------------------- */

    function revealActiveSubnavTab() {
        var tabs = document.querySelector(".analysis-subnav-tabs");
        if (!tabs) {
            return;
        }
        /* On the side rail the tabs stack, so there is nothing to
           scroll sideways and nothing to reveal. */
        if (tabs.closest('[data-layout="side"]')) {
            return;
        }
        var active = tabs.querySelector(".analysis-subnav-tab.active");
        if (!active) {
            return;
        }
        var overflow = tabs.scrollWidth - tabs.clientWidth;
        if (overflow <= 1) {
            return;
        }
        var target = active.offsetLeft - (tabs.clientWidth - active.offsetWidth) / 2;
        tabs.scrollTo({
            left: Math.max(0, Math.min(target, overflow)),
            behavior: "auto"
        });
    }

    function initSubnavShelf() {
        var tabs = document.querySelector(".analysis-subnav-tabs");
        if (!tabs) {
            return;
        }

        tabs.addEventListener("click", function (event) {
            var tab = event.target.closest(".analysis-subnav-tab");
            if (tab) {
                /* The view switch runs first; reveal after it paints. */
                window.setTimeout(revealActiveSubnavTab, 0);
            }
        });

        var observer = new MutationObserver(revealActiveSubnavTab);
        Array.prototype.forEach.call(
            tabs.querySelectorAll(".analysis-subnav-tab"),
            function (tab) {
                observer.observe(tab, {
                    attributes: true,
                    attributeFilter: ["class"]
                });
            }
        );

        revealActiveSubnavTab();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();
