/* =========================================================
   CAREERGAP MOTION LAYER

   Ten transitions from the reference reel, each tied to a
   state the page already has. Same rule as the craft layer:
   remove any one of them and the control still works, it
   just stops explaining where it came from.

   Timing: 140-200ms for anything a finger triggers, one
   surface-level exception (the theme wipe, 340ms) because a
   full-page repaint read at 180ms looks like a flash, not a
   wipe. Nothing overshoots: every curve is cubic-bezier
   (0.2, 0, 0, 1), which only decelerates.
========================================================= */

(function () {
    "use strict";

    var EASE = "cubic-bezier(0.2, 0, 0, 1)";
    /* The wipe is the one motion that crosses a whole screen, so it
       gets a curve that spends its time travelling instead of
       arriving in the first quarter and crawling the rest. */
    var WIPE_EASE = "cubic-bezier(0.4, 0, 0.2, 1)";
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    function still() {
        return reduce.matches;
    }

    function wait(ms) {
        return new Promise(function (resolve) { setTimeout(resolve, ms); });
    }

    /* -----------------------------------------------------
       SELECTION LOCK

       A drag across text is also a text selection, so a drag
       that lifts a card would smear a blue highlight over the
       panel behind it. The lock is scoped to the gesture: it
       goes on when the gesture becomes a drag or a swipe, and
       comes off the moment the finger lifts. A plain tap never
       touches it, so selecting and copying text still works.
    ----------------------------------------------------- */

    var lockDepth = 0;

    function lockSelection() {
        lockDepth += 1;
        document.documentElement.classList.add("cg-drag-lock");
        var selection = window.getSelection();
        if (selection && selection.removeAllRanges) {
            selection.removeAllRanges();
        }
    }

    function unlockSelection() {
        lockDepth = Math.max(0, lockDepth - 1);
        if (!lockDepth) {
            document.documentElement.classList.remove("cg-drag-lock");
        }
    }

    /* The browser's own text drag would start before the pointer
       moves far enough for us to notice; kill it while a gesture
       of ours is live. */
    document.addEventListener(
        "dragstart",
        function (event) {
            if (lockDepth) { event.preventDefault(); }
        },
        true
    );

    /* -----------------------------------------------------
       1. DARK MODE WIPE
       The new theme opens from the control that was pressed
       instead of swapping everywhere at once. The old theme
       is a sheet with a hole in it; the hole grows from the
       toggle. 340ms, decelerating, no bounce.
    ----------------------------------------------------- */

    /* The toggle has already flipped the theme by the time this runs:
       this listener is registered after script.js's, on the same
       element, so the attribute is new and the sheet has to paint the
       theme we just left. The hole then opens onto the new theme. */
    /* Registered so the wipe can animate the hole's radius directly.
       Without this the only animatable handle is mask-size, which changes
       the mask box as well as the hole and leaves a hard rectangular edge
       where the box ends. */
    var WIPE_R = "--cg-wipe-r";
    try {
        if (window.CSS && CSS.registerProperty) {
            CSS.registerProperty({ name: WIPE_R, syntax: "<length>", inherits: false, initialValue: "0px" });
        }
    } catch (_) {}

    /* The toggle has already flipped the theme by the time this runs: this
       listener is registered after script.js's, on the same element, so the
       attribute is new and the sheet has to paint the theme we just left. */
    function themeWipe(trigger) {
        var box = trigger.getBoundingClientRect();
        var cx = box.left + box.width / 2;
        var cy = box.top + box.height / 2;
        var dark = document.documentElement.getAttribute("data-theme") === "dark";
        var from = dark ? "#F5F2E9" : "#1A1F18";
        var far = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) + 24;

        document.documentElement.classList.add("cg-wiping");

        var sheet = document.createElement("div");
        sheet.className = "cg-wipe";
        sheet.style.background = from;
        sheet.style.setProperty(WIPE_R, "0px");

        var mask = "radial-gradient(circle " + Math.round(far) + "px at " + cx + "px " + cy + "px, " +
            "transparent calc(var(" + WIPE_R + ") - 44px), #000 calc(var(" + WIPE_R + ") + 8px))";
        sheet.style.webkitMaskImage = mask;
        sheet.style.maskImage = mask;
        sheet.style.webkitMaskRepeat = "no-repeat";
        sheet.style.maskRepeat = "no-repeat";
        document.body.appendChild(sheet);

        var rate = Number(window.cgWipeRate) > 0 ? Number(window.cgWipeRate) : 1;

        var anim = sheet.animate(
            [
                { offset: 0, opacity: 1, "--cg-wipe-r": "0px" },
                { offset: 0.97, opacity: 1, "--cg-wipe-r": Math.round(far) + "px" },
                { offset: 1, opacity: 0, "--cg-wipe-r": Math.round(far) + "px" }
            ],
            { duration: 600 * rate, easing: "cubic-bezier(0.33, 0, 0.28, 1)" }
        );
        anim.onfinish = function () {
            sheet.remove();
            document.documentElement.classList.remove("cg-wiping");
        };
    }

    function initWipe() {
        var toggle = document.getElementById("theme-toggle");
        if (!toggle) { return; }
        toggle.addEventListener("click", function () {
            if (still()) { return; }
            themeWipe(toggle);
        });
    }


    /* -----------------------------------------------------
       2. NUMBER ODOMETER
       Each digit is a column of 0-9 that rolls to its final
       value. 200ms per column, 45ms apart, so the number
       settles left to right instead of blinking into place.
    ----------------------------------------------------- */

    function odometer(node) {
        var raw = node.textContent.trim();
        var parts = raw.match(/^([\d.,]+)(.*)$/);
        if (!parts) { return; }

        var digits = parts[1];
        var suffix = parts[2] || "";
        var html = "";

        for (var i = 0; i < digits.length; i++) {
            var ch = digits.charAt(i);
            if (!/\d/.test(ch)) {
                html += '<span class="cg-od-stop">' + ch + "</span>";
                continue;
            }
            var strip = "";
            for (var d = 0; d < 10; d++) {
                strip += '<span class="cg-od-d">' + d + "</span>";
            }
            html +=
                '<span class="cg-od-col"><span class="cg-od-strip">' +
                strip +
                '</span></span><span class="cg-od-target">' + ch + "</span>";
        }

        node.innerHTML = html + (suffix ? '<span class="cg-od-stop">' + suffix + "</span>" : "");

        var columns = node.querySelectorAll(".cg-od-col");
        var targets = node.querySelectorAll(".cg-od-target");
        var delay = 60;

        Array.prototype.forEach.call(columns, function (col, index) {
            var target = Number(targets[index].textContent);
            var strip = col.querySelector(".cg-od-strip");
            /* The reel blurs the digit that is moving and leaves the ones
               already settled crisp, so the blur is tied to the roll and
               clears the moment the column stops. */
            strip.style.filter = "blur(0.9px)";
            var roll = strip.animate(
                [{ transform: "translateY(0)" }, { transform: "translateY(-" + target + "em)" }],
                { duration: 200, delay: delay + index * 45, easing: EASE, fill: "forwards" }
            );
            roll.onfinish = function () { strip.style.filter = "none"; };
        });

        node.setAttribute("data-cg-odometer", "done");
    }

    /* -----------------------------------------------------
       3. TEXT DECODE
       The headline resolves out of noise, left to right, in
       under 400ms. The real words are in aria-label the whole
       time, so a screen reader never hears the noise.
    ----------------------------------------------------- */

    function decode(node) {
        var text = node.textContent.replace(/\s+/g, " ").trim();
        if (!text || node.getAttribute("data-cg-decode") === "done") { return; }
        node.setAttribute("data-cg-decode", "done");
        node.setAttribute("aria-label", text);

        if (still()) { return; }

        var noise = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#$%&*+=<>/0123456789";
        var start = performance.now();
        var duration = 620;

        function frame(now) {
            var p = Math.min(1, (now - start) / duration);
            var settled = Math.floor(text.length * Math.max(0, (p - 0.3) / 0.7));
            var out = "";

            for (var i = 0; i < text.length; i++) {
                var ch = text.charAt(i);
                if (i < settled || ch === " ") {
                    out += ch;
                } else {
                    out += noise.charAt(Math.floor(Math.random() * noise.length));
                }
            }

            node.textContent = out;
            if (p < 1) {
                requestAnimationFrame(frame);
            } else {
                node.textContent = text;
            }
        }

        requestAnimationFrame(frame);
    }

    /* -----------------------------------------------------
       4. DRAG LIFT
       Project and skill cards lift under the finger and
       follow it, then settle back. The lift starts only after
       6px of movement, so a tap still taps, and the click is
       swallowed if the card was actually dragged.
    ----------------------------------------------------- */

    function initDragLift() {
        var SELECTOR = ".project-result-card, .skill-card";

        document.addEventListener(
            "pointerdown",
            function (event) {
                var card = event.target.closest(SELECTOR);
                if (!card || event.button !== 0 || still()) { return; }

                var startX = event.clientX;
                var startY = event.clientY;
                var lifted = false;
                var id = event.pointerId;

                function move(moveEvent) {
                    if (moveEvent.pointerId !== id) { return; }
                    var dx = moveEvent.clientX - startX;
                    var dy = moveEvent.clientY - startY;

                    if (!lifted && Math.hypot(dx, dy) > 6) {
                        lifted = true;
                        card.classList.add("cg-lifting");
                        lockSelection();
                        try { card.setPointerCapture(id); } catch (_) {}
                    }
                    if (!lifted) { return; }

                    card.style.transform = "translate(" + dx + "px," + dy + "px) scale(1.02)";
                }

                function up(upEvent) {
                    if (upEvent.pointerId !== id) { return; }
                    document.removeEventListener("pointermove", move);
                    document.removeEventListener("pointerup", up);
                    document.removeEventListener("pointercancel", up);
                    if (!lifted) { return; }

                    card.classList.remove("cg-lifting");
                    unlockSelection();
                    var anim = card.animate(
                        [
                            { transform: card.style.transform },
                            { transform: "translate(0,0) scale(1)" }
                        ],
                        { duration: 180, easing: EASE }
                    );
                    anim.onfinish = function () { card.style.transform = ""; };
                    card.addEventListener("click", function swallow(e) {
                        e.preventDefault();
                        e.stopPropagation();
                        card.removeEventListener("click", swallow, true);
                    }, true);
                }

                document.addEventListener("pointermove", move);
                document.addEventListener("pointerup", up);
                document.addEventListener("pointercancel", up);
            },
            true
        );
    }

    /* -----------------------------------------------------
       5. AVATAR FAN-OUT
       The account menu spreads out of the avatar in the
       corner: items arrive one after another, 30ms apart,
       from the avatar's direction.
    ----------------------------------------------------- */

    function initFanOut() {
        var menu = document.getElementById("profile-menu");
        if (!menu) { return; }

        var observer = new MutationObserver(function () {
            if (menu.classList.contains("hidden") || still()) { return; }
            var items = menu.querySelectorAll(".profile-menu-header, .profile-menu-item");
            Array.prototype.forEach.call(items, function (item, index) {
                item.animate(
                    [
                        { transform: "translate(-8px,-10px) scale(0.97)", opacity: 0 },
                        { transform: "translate(0,0) scale(1)", opacity: 1 }
                    ],
                    { duration: 160, delay: index * 30, easing: EASE, fill: "backwards" }
                );
            });
        });

        observer.observe(menu, { attributes: true, attributeFilter: ["class"] });
    }

    /* -----------------------------------------------------
       6. TOAST STACK
       Confirmations stack instead of replacing each other:
       a new one arrives at the top, the stack pushes down,
       each leaves on its own clock.
    ----------------------------------------------------- */

    var toastHost = null;

    function toast(message) {
        if (!toastHost) {
            toastHost = document.createElement("div");
            toastHost.className = "cg-toasts";
            toastHost.setAttribute("role", "status");
            toastHost.setAttribute("aria-live", "polite");
            document.body.appendChild(toastHost);
        }

        var item = document.createElement("div");
        item.className = "cg-toast";
        item.textContent = message;
        toastHost.appendChild(item);

        if (!still()) {
            item.animate(
                [
                    { transform: "translateY(-10px) scale(0.98)", opacity: 0 },
                    { transform: "translateY(0) scale(1)", opacity: 1 }
                ],
                { duration: 170, easing: EASE }
            );
        }

        setTimeout(function () {
            var out = item.animate(
                [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-8px)" }],
                { duration: 160, easing: EASE, fill: "forwards" }
            );
            out.onfinish = function () {
                item.remove();
                if (toastHost && !toastHost.children.length) {
                    toastHost.remove();
                    toastHost = null;
                }
            };
        }, 2600);
    }

    window.cgToast = toast;

    /* Redraw hook: lets the same draw run again when a surface is
       revisited, and lets the preview show it on demand. */
    window.cgRedrawTicks = function () {
        Array.prototype.forEach.call(document.querySelectorAll(".skill-status.matched"), function (node) {
            node.removeAttribute("data-cg-tick");
        });
        drawTicks(document);
    };

    /* -----------------------------------------------------
       7. SWIPE ACTIONS
       A saved analysis row slides left to show its own two
       actions, right to put them away. The buttons stay in
       the tab order either way.
    ----------------------------------------------------- */

    function initSwipe() {
        var REVEAL = 96;

        document.addEventListener(
            "pointerdown",
            function (event) {
                var row = event.target.closest(".analysis-history-item");
                if (!row || still()) { return; }
                if (event.target.closest(".analysis-history-actions")) { return; }

                var startX = event.clientX;
                var startY = event.clientY;
                var open = row.classList.contains("cg-swiped");
                var startOffset = open ? -REVEAL : 0;
                var decided = null;
                var id = event.pointerId;

                function move(moveEvent) {
                    if (moveEvent.pointerId !== id) { return; }
                    var dx = moveEvent.clientX - startX;
                    var dy = moveEvent.clientY - startY;

                    if (decided === null) {
                        if (Math.abs(dx) < 8) { return; }
                        decided = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
                        if (decided === "x") { lockSelection(); }
                    }
                    if (decided !== "x") { return; }

                    if (moveEvent.cancelable) { moveEvent.preventDefault(); }
                    var next = Math.min(0, Math.max(-REVEAL, startOffset + dx));
                    row.style.transform = "translateX(" + next + "px)";
                }

                function up(upEvent) {
                    if (upEvent.pointerId !== id) { return; }
                    document.removeEventListener("pointermove", move);
                    document.removeEventListener("pointerup", up);
                    document.removeEventListener("pointercancel", up);
                    if (decided !== "x") { return; }
                    unlockSelection();

                    var current = parseFloat((row.style.transform.match(/-?[\d.]+/) || [0])[0]) || 0;
                    var shouldOpen = current < -REVEAL / 2;
                    row.classList.toggle("cg-swiped", shouldOpen);
                    var target = shouldOpen ? -REVEAL : 0;
                    var anim = row.animate(
                        [{ transform: "translateX(" + current + "px)" }, { transform: "translateX(" + target + "px)" }],
                        { duration: 170, easing: EASE }
                    );
                    anim.onfinish = function () { row.style.transform = ""; };
                }

                document.addEventListener("pointermove", move);
                document.addEventListener("pointerup", up);
                document.addEventListener("pointercancel", up);
            },
            true
        );
    }

    /* -----------------------------------------------------
       8. CHECKMARK DRAW
       A matched skill's tick draws its own stroke when the
       row arrives, instead of appearing as a glyph.
    ----------------------------------------------------- */

    var TICK =
        '<svg class="cg-tick" viewBox="0 0 16 16" aria-hidden="true">' +
        '<path d="M3.4 8.6 L6.4 11.5 L12.6 4.8" fill="none" stroke="currentColor" ' +
        'stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    function drawTicks(root) {
        var ticks = (root || document).querySelectorAll(".skill-status.matched");
        Array.prototype.forEach.call(ticks, function (node) {
            if (node.getAttribute("data-cg-tick") === "done") { return; }
            node.setAttribute("data-cg-tick", "done");
            node.innerHTML = TICK;
            if (still()) { return; }
            var path = node.querySelector("path");
            var length = path.getTotalLength();
            path.style.strokeDasharray = length;
            path.animate(
                [{ strokeDashoffset: length }, { strokeDashoffset: 0 }],
                { duration: 200, delay: 60, easing: EASE, fill: "forwards" }
            );
        });
    }

    /* -----------------------------------------------------
       9. CAROUSEL DEPTH
       The resource carousel gives each card a little depth by
       where it sits relative to the centre of the strip.
    ----------------------------------------------------- */

    var carouselStrips = [];

    function initCarouselDepth() {
        var carousels = document.querySelectorAll("[data-carousel]");
        Array.prototype.forEach.call(carousels, function (strip) {
            if (strip.getAttribute("data-cg-depth") === "on") { return; }
            /* Only a strip that actually scrolls sideways gets depth. The
               page's [data-carousel] is a two-column grid, and shrinking
               and blurring its cards by distance from the container's
               centre just makes a grid look broken. */
            if (strip.scrollWidth <= strip.clientWidth + 8) { return; }
            strip.setAttribute("data-cg-depth", "on");
            carouselStrips.push(strip);
            var frame = 0;

            function paint() {
                frame = 0;
                if (still()) { return; }
                var box = strip.getBoundingClientRect();
                var centre = box.left + box.width / 2;
                Array.prototype.forEach.call(strip.children, function (card) {
                    var r = card.getBoundingClientRect();
                    var distance = Math.min(1, Math.abs(r.left + r.width / 2 - centre) / (box.width * 0.8));
                    /* The reel's strip is a centre card at full size with
                       the neighbours smaller, softer and tucked behind it,
                       so the strip reads as depth rather than a flat zoom. */
                    card.style.transform = "scale(" + (1 - distance * 0.16).toFixed(3) + ")";
                    card.style.filter = distance > 0.02 ? "blur(" + (distance * 1.1).toFixed(2) + "px)" : "none";
                    card.style.zIndex = String(10 - Math.round(distance * 8));
                    card.style.opacity = String(1 - distance * 0.12);
                });
            }

            strip.addEventListener("scroll", function () {
                if (!frame) { frame = requestAnimationFrame(paint); }
            }, { passive: true });

            paint();
        });
    }

    /* -----------------------------------------------------
       10. DELETE COLLAPSE
       Deleting a saved analysis shuts the row before it goes:
       height and opacity fall together, 180ms, then the app's
       own handler runs.
    ----------------------------------------------------- */

    function initDeleteCollapse() {
        document.addEventListener(
            "click",
            function (event) {
                var button = event.target.closest(".history-delete-button");
                if (!button) { return; }
                var row = button.closest(".analysis-history-item");
                if (!row || row.getAttribute("data-cg-collapsing") === "yes") { return; }

                event.preventDefault();
                event.stopPropagation();
                row.setAttribute("data-cg-collapsing", "yes");

                var height = row.getBoundingClientRect().height;
                var anim = row.animate(
                    [
                        { height: height + "px", opacity: 1, marginBottom: "0px" },
                        { height: "0px", opacity: 0, marginBottom: "-12px" }
                    ],
                    { duration: 180, easing: EASE, fill: "forwards" }
                );
                anim.onfinish = function () {
                    button.click();
                };
            },
            true
        );
    }

    /* -----------------------------------------------------
       WIRING
       The results view is re-rendered on every analysis, so
       the arrival motions hang off a mutation observer on the
       results container rather than off a one-time boot.
    ----------------------------------------------------- */

    function animateResults() {
        var score = document.querySelector(".score-number");
        if (score && score.getAttribute("data-cg-odometer") !== "done") {
            odometer(score);
        }
        var headline = document.querySelector("#results .results-intro h2, #results h2");
        if (headline) { decode(headline); }
        drawTicks(document);
        initCarouselDepth();
    }

    function watchResults() {
        var results = document.getElementById("results");
        if (!results) { return; }
        var pending = 0;
        new MutationObserver(function () {
            clearTimeout(pending);
            pending = setTimeout(animateResults, 60);
        }).observe(results, { childList: true, subtree: true });
    }

    function watchHistory() {
        var list = document.getElementById("analysis-history-list");
        if (!list) { return; }
        new MutationObserver(function (records) {
            var added = 0;
            var removed = 0;
            records.forEach(function (record) {
                added += record.addedNodes.length;
                removed += record.removedNodes.length;
            });
            if (added && !removed) { toast("Saved to your history"); }
            if (removed && !added) { toast("Analysis deleted"); }
        }).observe(list, { childList: true });
    }

    function boot() {
        initWipe();
        initDragLift();
        initFanOut();
        initSwipe();
        initCarouselDepth();
        initDeleteCollapse();
        watchResults();
        watchHistory();
        animateResults();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();
