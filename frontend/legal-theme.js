// Applies the saved theme before paint on the legal pages, the same
// way the main app's initTheme does, so these pages follow the same
// light/dark choice without a flash.
(function () {
    var theme = null;
    try {
        theme = localStorage.getItem("theme");
    } catch (_) {
        // Private browsing or storage disabled - ignore.
    }
    if (!theme) {
        theme = window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light";
    }
    document.documentElement.setAttribute("data-theme", theme);
})();
