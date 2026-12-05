/* PROINVENTIVE — render card lists from content.json (edited in Admin CMS)
   <div class="pi-cards" data-cards="pages.course.cards" data-kind="course|esg"></div>
   course: title · days · detail · image · theme
   esg:    title · image · href · linkLabel · theme
   Re-renders on i18n:change. */
(function () {
    "use strict";
    var root = document.querySelector("[data-cards]");
    if (!root) return;
    var path = root.getAttribute("data-cards");
    var kind = root.getAttribute("data-kind") || "course";
    var data = null;

    function lang() { return window.I18N ? I18N.get() : "th"; }
    function t(v) {
        if (v == null) return "";
        if (typeof v === "object") return v[lang()] != null ? v[lang()] : (v.th || "");
        return String(v);
    }
    function esc(s) {
        return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
    function resolve(obj, p) {
        return p.split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
    }

    function render() {
        if (!data) return;
        var cards = resolve(data, path);
        if (!Array.isArray(cards) || !cards.length) {
            root.innerHTML = '<p class="pi-cards-empty">' + (lang() === "th" ? "ยังไม่มีรายการ" : "No items yet") + "</p>";
            return;
        }
        root.innerHTML = cards.map(function (c) {
            var theme = "theme-" + (c.theme || "orange");
            var img = c.image
                ? '<img src="' + esc(c.image) + '" alt="' + esc(t(c.title)) + '" loading="lazy" onerror="this.outerHTML=\'<span class=pi-card-ph>' + (kind === "course" ? "🎓" : "🌱") + '</span>\'">'
                : '<span class="pi-card-ph">' + (kind === "course" ? "🎓" : "🌱") + "</span>";
            var body = "<h3>" + esc(t(c.title)) + "</h3>";
            if (kind === "course") {
                if (c.days) body += '<span class="pi-days">⏱ ' + esc(String(c.days)) + " " + (lang() === "th" ? "วัน" : (Number(c.days) === 1 ? "day" : "days")) + "</span>";
                if (t(c.detail)) body += '<p class="pi-card-detail">' + esc(t(c.detail)) + "</p>";
                if (c.href) {
                    var dl = /\.(zip|rar|pdf|7z)(\?|$)/i.test(c.href);
                    body += '<a class="pi-card-btn" href="' + esc(c.href) + '"' + (dl ? " download" : (/^https?:/i.test(c.href) ? ' target="_blank" rel="noopener"' : "")) + ">" +
                        esc(t(c.linkLabel) || (lang() === "th" ? (dl ? "ดาวน์โหลดแบบฝึกหัด ↓" : "ดูรายละเอียด →") : (dl ? "Download exercise ↓" : "Learn more →"))) + "</a>";
                }
            } else if (c.href) {
                body += '<span class="pi-card-link">' + esc(t(c.linkLabel) || (lang() === "th" ? "ดูรายละเอียด →" : "Learn more →")) + "</span>";
            }
            var inner = '<div class="pi-card-img">' + img + '</div><div class="pi-card-body">' + body + "</div>";
            if (kind === "esg" && c.href) {
                var ext = /^https?:/i.test(c.href);
                return '<a class="pi-card ' + theme + '" href="' + esc(c.href) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + inner + "</a>";
            }
            return '<div class="pi-card ' + theme + '">' + inner + "</div>";
        }).join("");
    }

    var src = document.currentScript && document.currentScript.src;
    var base = src ? src.replace(/[^/]+$/, "") : "";
    fetch(base + "content.json?t=" + Date.now())
        .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .then(function (d) { data = d; render(); })
        .catch(function (e) {
            root.innerHTML = '<p class="pi-cards-empty">โหลดข้อมูลไม่ได้: ' + esc(e.message) + "</p>";
        });
    document.addEventListener("i18n:change", render);
})();
