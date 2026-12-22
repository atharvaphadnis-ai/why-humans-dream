// main.js — the boring-but-necessary stuff
// menu, scroll reveal, floating stars in the hero, back-to-top button.
// written by Atharva Phadnis

(function () {
  "use strict";

  /* ---------- mobile menu ---------- */

  var menuBtn = document.getElementById("menuBtn");
  var navLinks = document.getElementById("navLinks");

  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
      navLinks.classList.toggle("open");
    });

    // close the menu after picking a section, feels nicer on phones
    navLinks.addEventListener("click", function () {
      navLinks.classList.remove("open");
    });
  }

  /* ---------- reveal on scroll ---------- */
  // any element with class "reveal" fades up when it enters the viewport.
  // if IntersectionObserver is missing (very old browser) we just show everything.

  var revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target); // animate once, then stop caring
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- floating stars in the hero ---------- */
  // spawns a handful of little glowing dots that drift upward, like the
  // last thoughts of the day. pure decoration, skipped for reduced-motion users.

  var lightsHost = document.getElementById("heroLights");
  var reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (lightsHost && !reduceMotion) {
    var COUNT = 14;

    var spawn = function () {
      for (var i = 0; i < COUNT; i++) {
        var dot = document.createElement("span");
        dot.style.left = (Math.random() * 100) + "%";
        dot.style.bottom = (-12 - Math.random() * 20) + "px";
        // random size 6..14px
        var size = 6 + Math.random() * 8;
        dot.style.width = size + "px";
        dot.style.height = size + "px";
        // slow dots travel slower and look "further away"
        var dur = 7 + Math.random() * 9;
        dot.style.animationDuration = dur + "s";
        dot.style.animationDelay = (-Math.random() * dur) + "s"; // negative = already mid-flight on load
        lightsHost.appendChild(dot);
      }
    };

    spawn();
  }

  /* ---------- back to top ---------- */

  var toTop = document.getElementById("toTop");

  if (toTop) {
    window.addEventListener("scroll", function () {
      if (window.scrollY > 900) {
        toTop.classList.add("show");
      } else {
        toTop.classList.remove("show");
      }
    }, { passive: true });

    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- footer year ---------- */

  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
})();
