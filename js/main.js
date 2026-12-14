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

   /* Mobile nav toggle */
   navToggle.addEventListener("click", function () {
      var isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", isOpen);
   });

   navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
         navLinks.classList.remove("open");
         navToggle.setAttribute("aria-expanded", "false");
      });
   });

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
   window.addEventListener("resize", updateActiveNav);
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
   var termLines = document.querySelectorAll(".terminal .term-line");
   var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

   if (termLines.length && !reduceMotion) {
      var termBody = document.querySelector(".terminal-body");
      var caret = document.querySelector(".terminal .term-caret");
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
})();
