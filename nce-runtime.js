(function() {
    var origin = "https://www.gentlemanlaw.com";
    var allowed = ["https://www.gentlemanlaw.com/", "https://www.gentlemanlaw.com/articles", "https://www.gentlemanlaw.com/articles/appeals-and-appellate-law-reversing-unfavorable-trial-decisions-in-illinois", "https://www.gentlemanlaw.com/articles/asset-protection-strategies-for-small-business-owners-legal-solutions-against-creditors", "https://www.gentlemanlaw.com/articles/breach-of-contract-disputes-your-rights-as-a-small-business-owner-in-illinois", "https://www.gentlemanlaw.com/articles/commercial-litigation-vs-mediation-when-to-pursue-aggressive-legal-action", "https://www.gentlemanlaw.com/articles/family-trust-disputes-and-estate-litigation-protecting-your-interests-in-illinois", "https://www.gentlemanlaw.com/articles/how-banks-violate-good-faith-and-fair-dealing-a-lender-liability-guide", "https://www.gentlemanlaw.com/articles/legal-malpractice-claims-in-chicago-how-to-prove-your-attorney-failed-you", "https://www.gentlemanlaw.com/articles/lender-liability-what-borrowers-need-to-know-about-wrongful-lending-practices", "https://www.gentlemanlaw.com/articles/professional-malpractice-beyond-attorneys-insurance-claims-and-corporate-wrongdoing", "https://www.gentlemanlaw.com/articles/the-case-within-a-case-understanding-legal-malpractice-litigation-strategy", "https://www.gentlemanlaw.com/articles/we-take-on-tough-cases-across-illinois-and-the-midwest", "https://www.gentlemanlaw.com/articles/what-all-jurors-should-know", "https://www.gentlemanlaw.com/articles/what-is-a-reasonable-attorney-fee", "https://www.gentlemanlaw.com/articles/when-insurance-companies-wrongfully-deny-claims-your-legal-options-in-illinois", "https://www.gentlemanlaw.com/articles/who-do-i-represent", "https://www.gentlemanlaw.com/articles/who-we-fight-for-plaintiff-only-representation-since-1998", "https://www.gentlemanlaw.com/articles/why-plaintiff-only-representation-matters-eliminating-conflicts-of-interest-in-your-legal-malpractice-case", "https://www.gentlemanlaw.com/attorney/joseph-t-gentleman", "https://www.gentlemanlaw.com/contact", "https://www.gentlemanlaw.com/disclaimer", "https://www.gentlemanlaw.com/legal-service/appellate-law-and-appeals", "https://www.gentlemanlaw.com/legal-service/breach-of-contract", "https://www.gentlemanlaw.com/legal-service/commercial-litigation", "https://www.gentlemanlaw.com/legal-service/family-disputes-involving-trusts-probate-estates-or-partnerships", "https://www.gentlemanlaw.com/legal-service/legal-malpractice", "https://www.gentlemanlaw.com/legal-service/lender-liability", "https://www.gentlemanlaw.com/notable-cases", "https://www.gentlemanlaw.com/practice-areas", "https://www.gentlemanlaw.com/reviews"];
    var page = window.__NCE_PAGE__ || { path: "/", root: "./" };
    var relativeRoot = page.root || "./";
    var pageBase = origin + (page.path || "/");

    // www-insensitive same-site check, mirroring the server-side crawler:
    // canonical-host links (www vs bare domain) are still internal.
    function siteHost(host) {
        var h = (host || "").toLowerCase();
        return h.indexOf("www.") === 0 ? h.slice(4) : h;
    }
    var exportHost = siteHost(origin.replace(/^https?:\/\//, ""));
    function isInternalUrl(url) { return siteHost(url.host) === exportHost; }

    function normalizePath(pathname) {
        var withoutIndex = pathname.replace(/\/index\.html$/i, "");
        var withoutTrailingSlash = withoutIndex.replace(/\/$/, "");
        return withoutTrailingSlash || "/";
    }

    var currentPath = normalizePath(page.path || "/");

    // page.path is the page's DISK path (decoded, matching the ZIP entry);
    // url.pathname is percent-encoded. Compare in one space, or a page at
    // /café never recognises a link to itself. The href we EMIT stays
    // encoded — that is the form that resolves to the file we wrote.
    function decodePath(p) { try { return decodeURIComponent(p); } catch (e) { return p; } }
    function isSelfPath(clean) { return decodePath(clean) === currentPath; }

    function buildExportHref(url) {
        var clean = normalizePath(url.pathname);
        if (isSelfPath(clean) && url.hash) {
            return url.hash;
        }

        var targetPath = clean === "/" ? "index.html" : clean.substring(1) + "/index.html";
        return relativeRoot + targetPath + (url.hash || "");
    }

    function neutralizeLink(a) {
        if (!a) return;
        var rawHref = a.getAttribute("href");
        if (!rawHref) return;
        if (a.getAttribute("data-nce-checked") === rawHref) return;

        a.setAttribute("data-nce-checked", rawHref);

        // Ignore anchors, JS, mailto, tel
        if (rawHref.indexOf("#") === 0 || rawHref.indexOf("javascript:") === 0 || rawHref.indexOf("mailto:") === 0 || rawHref.indexOf("tel:") === 0) return;

        try {
            // Crucial: Resolve against intended page URL, NOT local filesystem.
            var url = new URL(rawHref, pageBase);
            if (isInternalUrl(url)) {
                // Internal link
                var clean = normalizePath(url.pathname);
                var full = origin + clean;
                var isExported = allowed.indexOf(full) !== -1;

                if (!isExported) {
                    // Block unexported pages
                    a.setAttribute("href", "javascript:void(0)");
                    a.removeAttribute("target");
                    a.style.cursor = "default";
                } else {
                    a.setAttribute("href", buildExportHref(url));
                    if (a.style.cursor === "default") {
                        a.style.cursor = "";
                    }
                }
            } else {
                // External link
                if (a.getAttribute("target") !== "_blank") {
                    a.setAttribute("target", "_top");
                }
            }
        } catch(err) {}
    }

    // Process existing links immediately
    document.querySelectorAll("a[href]").forEach(neutralizeLink);

    // Watch for dynamically added links (e.g., React portals, dropdowns)
    var observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            mutation.addedNodes.forEach(function(node) {
                if (node.nodeType === 1) { // ELEMENT_NODE
                    if (node.tagName === "A") neutralizeLink(node);
                    if (node.querySelectorAll) {
                        node.querySelectorAll("a[href]").forEach(neutralizeLink);
                    }
                }
            });
            if (mutation.type === "attributes" && mutation.attributeName === "href") {
                neutralizeLink(mutation.target);
            }
        });
    });
    // Target documentElement to catch portals/overlays injected outside <body>
    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });

    // Fallback event blackhole for advanced SPAs targeting unexported links
    var events = ["click", "mousedown", "mouseup", "pointerdown", "pointerup", "touchstart", "touchend"];
    events.forEach(function(ev) {
        document.addEventListener(ev, function(e) {
            var a = e.target.closest("a");
            if (!a) return;
            var rawHref = a.getAttribute("href");
            if (!rawHref || rawHref.indexOf("#") === 0) return;

            // Blackhole neutralized links completely across all interactions
            if (rawHref.indexOf("javascript:void(0)") !== -1) {
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();
                return;
            }

            // Offline file:// routing fallback
            if (ev === "click" && window.location.protocol === "file:") {
                try {
                    var url = new URL(rawHref, pageBase);
                    if (isInternalUrl(url)) {
                        e.preventDefault();
                        e.stopPropagation();
                        e.stopImmediatePropagation();

                        var clean = normalizePath(url.pathname);
                        var full = origin + clean;
                        var isExported = allowed.indexOf(full) !== -1;
                        if (isExported) {
                            if (isSelfPath(clean) && url.hash) {
                                var el = document.querySelector(url.hash);
                                if (el) { el.scrollIntoView({ behavior: 'smooth' }); }
                                else { window.location.hash = url.hash; }
                                return;
                            }

                            window.location.href = buildExportHref(url);
                        }
                        return;
                    }
                } catch(err) {}
            }
        }, true);
    });
})();
