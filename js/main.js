(function () {
   "use strict";

   if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
   }

   var nav = document.getElementById("nav");
   var navToggle = document.getElementById("nav-toggle");
   var navLinks = document.getElementById("nav-links");
   var progressBar = document.getElementById("progress-bar");
   var sections = document.querySelectorAll("section[id], header[id]");
   var navAnchors = document.querySelectorAll("[data-section]");

   /* Mobile nav: full-screen overlay menu. Locks page scroll while open,
      and closes on a link tap, the Esc key, or a desktop-sized resize. */
   var navIndicator = document.getElementById("nav-indicator");
   var root = document.documentElement;

   function setMenu(open) {
      nav.classList.toggle("open", open);
      root.classList.toggle("nav-locked", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
   }

   navToggle.addEventListener("click", function () {
      setMenu(!nav.classList.contains("open"));
   });

   nav.querySelectorAll(".nav-menu a, .nav-brand").forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
   });

   document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
         setMenu(false);
         navToggle.focus();
      }
   });

   /* Desktop: slide the soft pill behind the active link */
   function moveIndicator() {
      if (!navIndicator) { return; }
      var active = navLinks.querySelector("a.active");
      if (!active || !active.offsetWidth) {
         navIndicator.classList.remove("is-visible");
         return;
      }
      navIndicator.style.width = active.offsetWidth + "px";
      navIndicator.style.transform = "translateX(" + active.offsetLeft + "px)";
      navIndicator.classList.add("is-visible");
   }

   /* Solid nav background + scroll progress + active nav link, batched on scroll */
   var sectionList = Array.prototype.slice.call(sections);

   function updateActiveNav() {
      var activeId = sectionList[0].id;
      var threshold = 140;
      sectionList.forEach(function (section) {
         if (section.getBoundingClientRect().top - threshold <= 0) {
            activeId = section.id;
         }
      });
      /* At the very bottom the last section may be too short to reach the threshold */
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
         activeId = sectionList[sectionList.length - 1].id;
      }
      navAnchors.forEach(function (a) {
         a.classList.toggle("active", a.getAttribute("data-section") === activeId);
      });
      moveIndicator();
   }

   function onScroll() {
      nav.classList.toggle("solid", window.scrollY > 60);

      var scrollTop = window.scrollY;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      progressBar.style.width = pct + "%";

      updateActiveNav();
   }
   window.addEventListener("scroll", onScroll, { passive: true });
   window.addEventListener("resize", function () {
      if (window.innerWidth > 900 && nav.classList.contains("open")) { setMenu(false); }
      updateActiveNav();
   });
   /* Link widths change once web fonts settle and as the pill condenses */
   window.addEventListener("load", moveIndicator);
   nav.querySelector(".nav-shell").addEventListener("transitionend", moveIndicator);
   onScroll();

   /* Collapsible timeline details: progressive enhancement, so content stays open without JS */
   document.querySelectorAll(".fold-toggle").forEach(function (toggle) {
      var panel = document.getElementById(toggle.getAttribute("aria-controls"));
      var label = toggle.querySelector(".fold-toggle-text");
      if (!panel) { return; }

      function setExpanded(expanded) {
         toggle.setAttribute("aria-expanded", expanded);
         panel.classList.toggle("is-collapsed", !expanded);
         if (label) {
            label.textContent = label.getAttribute(expanded ? "data-open" : "data-closed");
         }
      }

      toggle.addEventListener("click", function () {
         setExpanded(toggle.getAttribute("aria-expanded") !== "true");
      });

      setExpanded(false);
      toggle.hidden = false;
   });

   /* Hero terminal: type each line in turn. The full text is in the markup,
      so without JS (or with reduced motion) it simply shows complete. */
   var termLines = document.querySelectorAll(".hero .terminal .term-line");
   var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

   if (termLines.length && !reduceMotion) {
      var termBody = document.querySelector(".hero .terminal-body");
      var caret = document.querySelector(".hero .terminal .term-caret");
      var texts = Array.prototype.map.call(termLines, function (line) {
         return line.textContent;
      });

      /* Hold the finished height so the hero doesn't shift while typing */
      termBody.style.minHeight = termBody.offsetHeight + "px";

      termLines.forEach(function (line) {
         line.textContent = "";
         line.classList.add("is-pending");
      });

      var typeLine = function (index) {
         if (index >= termLines.length) { return; }
         var line = termLines[index];
         var text = texts[index];
         var isCmd = line.classList.contains("term-cmd");
         var typed = document.createTextNode("");
         var pos = 0;

         line.appendChild(typed);
         if (caret) { line.appendChild(caret); }
         line.classList.remove("is-pending");

         var tick = function () {
            if (pos < text.length) {
               pos += isCmd ? 1 : 3;
               typed.nodeValue = text.slice(0, pos);
               setTimeout(tick, isCmd ? 70 : 18);
            } else {
               setTimeout(function () { typeLine(index + 1); }, isCmd ? 260 : 520);
            }
         };
         tick();
      };

      setTimeout(function () { typeLine(0); }, 700);
   }

   /* Skills key: count each pill colour, show the total, and let each
      colour toggle a highlight of its pills across the board */
   var skillsGrid = document.querySelector(".skills-grid");
   var keyButtons = document.querySelectorAll(".skill-legend button[data-filter]");

   if (skillsGrid && keyButtons.length) {
      var pills = skillsGrid.querySelectorAll(".skill-tags li");
      var counts = { lang: 0, tool: 0, practice: 0 };
      Array.prototype.forEach.call(pills, function (pill) {
         if (pill.classList.contains("is-lang")) { counts.lang++; }
         else if (pill.classList.contains("is-practice")) { counts.practice++; }
         else { counts.tool++; }
      });

      var total = document.querySelector(".skill-total-value");
      if (total) { total.textContent = pills.length; }

      keyButtons.forEach(function (button) {
         var filter = button.getAttribute("data-filter");
         var count = button.querySelector(".skill-legend-count");
         if (count) { count.textContent = counts[filter]; }

         button.addEventListener("click", function () {
            var isOn = button.getAttribute("aria-pressed") === "true";
            keyButtons.forEach(function (other) { other.setAttribute("aria-pressed", "false"); });
            if (isOn) {
               skillsGrid.removeAttribute("data-filter");
            } else {
               button.setAttribute("aria-pressed", "true");
               skillsGrid.setAttribute("data-filter", filter);
            }
         });
      });
   }

   var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
         if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            obs.unobserve(entry.target);
         }
      });
   }, { threshold: 0.15 });

   document.querySelectorAll(".reveal").forEach(function (el) {
      revealObserver.observe(el);
   });

   /* Footer copyright year stays current */
   var footerYear = document.getElementById("footer-year");
   if (footerYear) {
      footerYear.textContent = new Date().getFullYear();
   }
})();
