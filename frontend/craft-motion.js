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
    /* Night falls down the page. The page stays in the outgoing theme and a
       second, fully rendered copy of it - scoped to the incoming theme - is
       stacked on top and eaten away from the top by a scalloped cloud edge.
       Both trees are real DOM, so the light page is genuinely visible under
       the edge for the whole descent. The copy is inert and thrown away at
       the end, so nothing is carried in normal use. */
    var SVG_NS = "http://www.w3.org/2000/svg";

    /* the mask lives in the document and its scalloped edge is moved by
       rewriting the path each frame: a data-uri mask cannot be animated
       reliably, and this way the edge is exact at every step */
    function nightMask(W, H, shape, spread) {
        var svg = document.createElementNS(SVG_NS, "svg");
        svg.setAttribute("class", "cg-night-mask-defs");
        svg.setAttribute("width", "0");
        svg.setAttribute("height", "0");
        svg.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;";

        var defs = document.createElementNS(SVG_NS, "defs");
        var mask = document.createElementNS(SVG_NS, "mask");
        mask.setAttribute("id", "cg-night-mask");
        mask.setAttribute("maskUnits", "userSpaceOnUse");
        mask.setAttribute("x", "0");
        mask.setAttribute("y", "0");
        mask.setAttribute("width", W);
        mask.setAttribute("height", H);
        var keep = document.createElementNS(SVG_NS, "rect");
        keep.setAttribute("width", "100%");
        keep.setAttribute("height", "100%");
        keep.setAttribute("fill", "black");
        /* filters inside a mask do not survive on HTML content, so the soft
           edge is a short stack of offset paths fading to solid */
        mask.appendChild(keep);
        var stack = [];
        var GREYS = [0, 18, 58, 110, 160, 205, 255];
        for (var g = 0; g < GREYS.length; g++) {
            var band = document.createElementNS(SVG_NS, "path");
            var v = GREYS[g];
            band.setAttribute("fill", "rgb(" + v + "," + v + "," + v + ")");
            mask.appendChild(band);
            stack.push({ node: band, offset: (g - 3) * (spread || 2.5) });
        }

        defs.appendChild(mask);
        svg.appendChild(defs);
        document.body.appendChild(svg);

        if (!shape) { shape = cloudShape; }

        return {
            node: svg,
            paint: function (base) {
                for (var s2 = 0; s2 < stack.length; s2++) {
                    var off = stack[s2].offset;
                    var pts = [];
                    for (var x = -30; x <= W + 30; x += 12) {
                        pts.push([x, base + off + shape(x)]);
                    }
                    var last = pts[pts.length - 1];
                    var d = "M-30 -40 L" + last[0].toFixed(1) + " -40 L" + last[0].toFixed(1) + " " + last[1].toFixed(1);
                    for (var i = pts.length - 1; i > 0; i--) {
                        var mx = (pts[i][0] + pts[i - 1][0]) / 2;
                        var my = (pts[i][1] + pts[i - 1][1]) / 2;
                        d += "Q" + pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1) + " " + mx.toFixed(1) + " " + my.toFixed(1);
                    }
                    d += "L-30 -40 Z";
                    stack[s2].node.setAttribute("d", d);
                }
            }
        };
    }

    /* a few rules are written against the root element, so they would not reach
       inside the copy; restate them against any themed ancestor */
    function scopedThemeRules(theme) {
        var out = "";
        var needle = 'html[data-theme="' + theme + '"]';
        var rootNeedle = ':root[data-theme="' + theme + '"]';
        for (var i = 0; i < document.styleSheets.length; i++) {
            var rules;
            try { rules = document.styleSheets[i].cssRules; } catch (e) { continue; }
            for (var j = 0; j < rules.length; j++) {
                var sel = rules[j].selectorText;
                if (!sel) { continue; }
                if (sel.indexOf(needle) === -1 && sel.indexOf(rootNeedle) === -1) { continue; }
                var scoped = sel.split(needle).join('[data-theme="' + theme + '"]')
                                .split(rootNeedle).join('[data-theme="' + theme + '"]');
                out += scoped + "{" + rules[j].style.cssText + "}";
            }
        }
        return out;
    }

    function cloudShape(x) {
        var t = Math.PI * 2;
        return 18 * Math.sin(t * x / 150 + 1.1) +
            10 * Math.sin(t * x / 78 - 0.6) +
            6 * Math.sin(t * x / 39 + 2.0) +
            4 * Math.sin(t * x / 19 - 1.4);
    }

    /* a heavier, slower line: long swells with a short ripple riding on them */
    function pourShape(x) {
        var t = Math.PI * 2;
        return 30 * Math.sin(t * x / 230 + 0.4) +
            15 * Math.sin(t * x / 104 - 1.7) +
            7 * Math.sin(t * x / 47 + 2.4);
    }

    var fogDrift = 0;
    function fogShape(x) {
        var t = Math.PI * 2;
        var d = x + fogDrift;
        return 34 * Math.sin(t * d / 260 + 0.9) +
            16 * Math.sin(t * d / 120 - 2.1) +
            9 * Math.sin(t * d / 58 + 0.2);
    }

    function easeInOutSine(t) { return 0.5 - 0.5 * Math.cos(Math.PI * t); }
    function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function easeIn(t) { return t * t * (3 - 2 * t); }

    /* Each arrival brings its own mask, its own timing and, where the idea
       needs one, its own weather inside the copy. Everything the copy holds
       is clipped by the same mask, so the weather can only exist where the
       dark has already arrived. */
    var ARRIVALS = {
        nightfall: {
            duration: 700,
            night: true,
            mask: "svg",
            ease: function (t) { return t; },
            apply: function (c) {
                c.maskDef.paint(-40 + (1.15 * c.H + 40) * c.q);
            }
        },
        stars: {
            duration: 900,
            night: false,
            mask: "css",
            ease: easeInOutSine,
            build: function (c) {
                /* the sky comes out over the light page first, so the stars are
                   ink on cream here rather than light on dark; they fade as the
                   night closes in, leaving the page where the real theme is */
                var layer = document.createElement("div");
                layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147482902;opacity:0;";
                var seed = 40151;
                function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
                for (var i = 0; i < 36; i++) {
                    var x = 10 + rnd() * (c.W - 20);
                    var y = rnd() * c.H * 0.96;
                    var r = 1.1 + rnd() * 1.4;
                    var d = document.createElement("i");
                    d.style.cssText = "position:absolute;left:" + x.toFixed(1) + "px;top:" + y.toFixed(1) +
                        "px;width:" + (r * 2).toFixed(2) + "px;height:" + (r * 2).toFixed(2) +
                        "px;border-radius:50%;background:rgba(52,64,48,0.62);opacity:" + (0.35 + rnd() * 0.5).toFixed(2) + ";";
                    layer.appendChild(d);
                }
                var moon = document.createElement("i");
                moon.style.cssText = "position:absolute;left:" + (c.W * 0.5 - 10) + "px;top:" + (c.H * 0.145 - 10) +
                    "px;width:20px;height:20px;border-radius:50%;opacity:.55;box-shadow:inset -4px 2px 0 0 rgba(52,64,48,0.62);";
                layer.appendChild(moon);
                document.body.appendChild(layer);
                return { stars: layer };
            },
            apply: function (c) {
                var R = Math.hypot(c.W, c.H) * 0.62;
                var inner = R * Math.pow(1 - c.q, 1.35);
                var band = (80 + 80 * (1 - c.q)) * (1 - Math.pow(c.q, 3.2));
                var m = "radial-gradient(circle " + R.toFixed(1) + "px at " + (c.W * 0.5).toFixed(1) + "px " + (c.H * 0.45).toFixed(1) +
                    "px,rgba(0,0,0,0) 0px,rgba(0,0,0,0) " + inner.toFixed(1) + "px,#000 " + (inner + band).toFixed(1) + "px)";
                c.host.style.maskImage = m;
                c.host.style.webkitMaskImage = m;
                var up = Math.min(1, c.p / 0.28);
                var down = c.p > 0.66 ? 1 - (c.p - 0.66) / 0.3 : 1;
                c.extras.stars.style.opacity = (Math.max(0, Math.min(up, down))).toFixed(3);
            }
        },
        fog: {
            duration: 950,
            night: false,
            mask: "svg",
            shape: fogShape,
            spread: 26,
            ease: easeInOutSine,
            build: function (c) {
                var layer = document.createElement("div");
                layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:6;overflow:hidden;";
                var bands = [
                    ["-10%", "rgba(214,228,199,0.055)", "58%", "0.9"],
                    ["-30%", "rgba(198,216,167,0.035)", "84%", "1.6"]
                ];
                for (var i = 0; i < bands.length; i++) {
                    var b = document.createElement("i");
                    b.style.cssText = "position:absolute;left:-30%;width:160%;height:" + bands[i][2] +
                        ";top:" + (i * 26) + "%;border-radius:50%;filter:blur(46px);" +
                        "background:radial-gradient(closest-side," + bands[i][1] + ",rgba(0,0,0,0) 78%);";
                    layer.appendChild(b);
                }
                c.stage.appendChild(layer);
                return { mist: layer };
            },
            apply: function (c) {
                fogDrift = -120 * c.p;
                c.maskDef.paint(-300 + (1.42 * c.H + 300) * c.q);
                c.extras.mist.style.transform = "translate3d(" + (c.q * 44).toFixed(1) + "px," + (c.q * c.H * 0.5).toFixed(1) + "px,0)";
            }
        },
        ink: {
            duration: 820,
            night: false,
            mask: "svg",
            shape: pourShape,
            ease: easeIn,
            apply: function (c) {
                c.maskDef.paint(-90 + (1.3 * c.H + 90) * c.q);
            }
        },
        eclipse: {
            duration: 780,
            night: true,
            mask: "css",
            ease: easeInOutCubic,
            build: function (c) { return {}; },
            apply: function (c) {
                var max = Math.hypot(c.W, c.H) * 1.3;
                var r = 12 + (max - 12) * c.q;
                var m = "radial-gradient(circle " + r.toFixed(1) + "px at " + c.cx.toFixed(1) + "px " + c.cy.toFixed(1) +
                    "px,#000 0px,#000 " + (r - 70).toFixed(1) + "px,rgba(0,0,0,0) " + r.toFixed(1) + "px)";
                c.host.style.maskImage = m;
                c.host.style.webkitMaskImage = m;
            }
        }
    };

    function nightLayer(W, H) {
        var layer = document.createElement("div");
        layer.className = "cg-night";
        layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:5;";
        var seed = 20137;
        function rnd() {
            seed = (seed * 1103515245 + 12345) & 0x7fffffff;
            return seed / 0x7fffffff;
        }
        var moonX = W * 0.5;
        var moonY = H * 0.158;
        for (var i = 0; i < 30; i++) {
            var x = 8 + rnd() * (W - 16);
            var y = rnd() * H * 0.94;
            if (Math.abs(x - moonX) < 46 && Math.abs(y - moonY) < 46) { continue; }
            var d = document.createElement("i");
            var r = 1 + rnd() * 1.5;
            d.style.cssText = "position:absolute;left:" + x.toFixed(1) + "px;top:" + y.toFixed(1) +
                "px;width:" + (r * 2).toFixed(2) + "px;height:" + (r * 2).toFixed(2) +
                "px;border-radius:50%;background:#F2F5E9;opacity:" + (0.20 + rnd() * 0.26).toFixed(2) + ";";
            layer.appendChild(d);
        }
        var moon = document.createElement("i");
        moon.style.cssText = "position:absolute;left:" + (moonX - 11) + "px;top:" + (moonY - 11) +
            "px;width:22px;height:22px;border-radius:50%;opacity:.5;box-shadow:inset -4px 2px 0 0 #F2F5E9;";
        layer.appendChild(moon);
        return layer;
    }

    function themeWipe(from, to, setTheme) {
        var W = innerWidth;
        var H = innerHeight;
        var rate = Number(window.cgWipeRate) > 0 ? Number(window.cgWipeRate) : 1;
        var arrival = ARRIVALS[window.cgThemeOption] || ARRIVALS.nightfall;
        var duration = arrival.duration * rate;
        if (window.cgWipeHold) { duration = Number(window.cgWipeHold); }

        if (still() || !window.CSS || !CSS.supports("mask-image", "url(#x)")) {
            setTheme(to);
            return;
        }

        var scrollY = window.scrollY || document.documentElement.scrollTop || 0;

        var patch = document.createElement("style");
        patch.id = "cg-theme-scope";
        patch.textContent = scopedThemeRules(to);
        document.head.appendChild(patch);

        /* The copy goes in a shadow root with the page's own stylesheets adopted
           into it: inside there is no <html>, so rules written against the root
           element cannot leak the outgoing theme into the copy, while rules
           written against [data-theme] follow the copy's own attribute. */
        var host = document.createElement("div");
        host.className = "cg-night-copy";
        host.setAttribute("aria-hidden", "true");
        host.setAttribute("inert", "");
        host.setAttribute("data-theme", to);
        host.style.cssText = "position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:2147482900;" +
            (arrival.mask === "svg"
                ? "mask-image:url(#cg-night-mask);mask-size:100% 100%;mask-position:0 0;mask-repeat:no-repeat;" +
                  "-webkit-mask-image:url(#cg-night-mask);-webkit-mask-size:100% 100%;" +
                  "-webkit-mask-position:0 0;-webkit-mask-repeat:no-repeat;"
                : "mask-repeat:no-repeat;-webkit-mask-repeat:no-repeat;");

        var shadow = host.attachShadow({ mode: "open" });
        var sheet = new CSSStyleSheet();
        var css = "";
        for (var si = 0; si < document.styleSheets.length; si++) {
            try {
                var rs = document.styleSheets[si].cssRules;
                for (var ri = 0; ri < rs.length; ri++) { css += rs[ri].cssText + "\n"; }
            } catch (e) {}
        }
        /* root-scoped theme rules have to follow the copy's own attribute */
        css = css.split('html[data-theme="dark"]').join('[data-theme="dark"]')
                 .split('html[data-theme="light"]').join('[data-theme="light"]');
        sheet.replaceSync(css);
        shadow.adoptedStyleSheets = [sheet];

        /* custom properties inherit into a shadow tree from its host, but the
           page's token blocks are written against [data-theme]; copy the whole
           resolved token set onto the stage so the copy cannot miss one */
        var probe = document.createElement("div");
        probe.setAttribute("data-theme", to);
        probe.style.cssText = "position:absolute;left:-9999px;top:0;width:1px;height:1px;";
        document.body.appendChild(probe);
        var pcs = getComputedStyle(probe);
        var tokenCss = "";
        for (var vi = 0; vi < pcs.length; vi++) {
            var pname = pcs[vi];
            if (pname.indexOf("--") === 0) { tokenCss += pname + ":" + pcs.getPropertyValue(pname) + ";"; }
        }
        probe.remove();

        var stage = document.createElement("div");
        stage.style.cssText = tokenCss + "position:relative;min-height:100%;background:var(--ref-page);";

        var inner = document.createElement("div");
        inner.style.cssText = "position:absolute;left:0;top:" + (-scrollY) + "px;width:100%;";

        var copy = document.body.cloneNode(true);
        copy.removeAttribute("id");
        var ids = copy.querySelectorAll("[id]");
        for (var i = 0; i < ids.length; i++) { ids[i].removeAttribute("id"); }

        var oIn = document.body.querySelectorAll("input,textarea,select");
        var cIn = copy.querySelectorAll("input,textarea,select");
        for (var k = 0; k < oIn.length && k < cIn.length; k++) {
            try {
                if (oIn[k].tagName === "SELECT") { cIn[k].selectedIndex = oIn[k].selectedIndex; }
                else if (oIn[k].type === "checkbox" || oIn[k].type === "radio") { cIn[k].checked = oIn[k].checked; }
                else { cIn[k].value = oIn[k].value; }
            } catch (_) {}
        }
        var oScroll = document.body.querySelectorAll("*");
        var cScroll = copy.querySelectorAll("*");
        for (var m = 0; m < oScroll.length && m < cScroll.length; m++) {
            if (oScroll[m].scrollLeft) { cScroll[m].scrollLeft = oScroll[m].scrollLeft; }
            if (oScroll[m].scrollTop) { cScroll[m].scrollTop = oScroll[m].scrollTop; }
        }

        inner.appendChild(copy);
        stage.appendChild(inner);
        if (arrival.night) { stage.appendChild(nightLayer(W, H)); }
        shadow.appendChild(stage);
        document.body.appendChild(host);
        var wrap = host;

        var maskDef = arrival.mask === "svg" ? nightMask(W, H, arrival.shape || null, arrival.spread) : null;
        var tRect = document.getElementById("theme-toggle");
        var cx = W * 0.5, cy = H * 0.16;
        if (tRect) {
            var b = tRect.getBoundingClientRect();
            cx = b.left + b.width / 2;
            cy = b.top + b.height / 2;
        }
        var extras = arrival.build ? arrival.build({ stage: stage, W: W, H: H, cx: cx, cy: cy }) : {};
        function paint(p) {
            var q = arrival.ease ? arrival.ease(p) : p;
            arrival.apply({ p: p, q: q, host: host, maskDef: maskDef, W: W, H: H, stage: stage, extras: extras, cx: cx, cy: cy });
        }
        paint(0);

        function teardown() {
            wrap.remove();
            if (maskDef) { maskDef.node.remove(); }
            if (extras.ring) { extras.ring.remove(); }
            if (extras.stars) { extras.stars.remove(); }
            patch.remove();
            if (!arrival.night) { return; }
            var tail = nightLayer(W, H);
            tail.style.position = "fixed";
            tail.style.zIndex = "2147482900";
            tail.style.opacity = "1";
            document.body.appendChild(tail);
            requestAnimationFrame(function () {
                tail.style.transition = "opacity 380ms ease";
                tail.style.opacity = "0";
                setTimeout(function () { tail.remove(); }, 420);
            });
        }

        if (typeof window.cgWipeFreeze === "number") {
            paint(window.cgWipeFreeze);
            window.cgWipeSet = paint;
            return;
        }

        var start = null;
        function step(ts) {
            if (start === null) { start = ts; }
            var p = Math.min(1, (ts - start) / duration);
            paint(p);
            if (p < 1) {
                requestAnimationFrame(step);
            } else {
                setTheme(to);
                teardown();
            }
        }
        requestAnimationFrame(step);
    }

    function initWipe() {
        var toggle = document.getElementById("theme-toggle");
        if (!toggle) { return; }

        function setTheme(theme) {
            document.documentElement.setAttribute("data-theme", theme);
            try { localStorage.setItem("theme", theme); } catch (_) {}
            toggle.setAttribute("aria-pressed", theme === "dark");
            toggle.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
        }

        /* caught on the way down so the page's own handler cannot flip the
           theme while the copy is being made from it */
        document.addEventListener("click", function (e) {
            var hit = e.target && e.target.closest ? e.target.closest("#theme-toggle") : null;
            if (!hit) { return; }
            e.stopPropagation();
            e.preventDefault();
            var from = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
            var to = from === "dark" ? "light" : "dark";
            themeWipe(from, to, setTheme);
        }, true);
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
