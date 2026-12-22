// lab.js — two interactive bits:
//   1) the night-shift lab in section 5 (run a whole night of sleep cycles)
//   2) the quiz in section 8
// written by Atharva Phadnis

(function () {
  "use strict";

  /* =========================================================
     PART 1 — the night lab
     One cycle = 90 minutes. Deep sleep is front-loaded (it shrinks
     every lap), REM grows every lap. These are rough averages of a
     typical adult night — the note in the HTML says so too.
     ========================================================= */

  var speedSlider = document.getElementById("labSpeed");
  var speedLabel  = document.getElementById("labSpeedLabel");
  var launchBtn   = document.getElementById("labLaunch");
  var resetBtn    = document.getElementById("labReset");
  var strip       = document.getElementById("labStrip");
  var sleeper     = document.getElementById("labSleeper");
  var outCycles   = document.getElementById("labCycles");
  var outRem      = document.getElementById("labRem");
  var outRecall   = document.getElementById("labRecall");

  if (speedSlider && strip && sleeper) {

    var CYCLE_MIN = 90;
    // per-cycle minutes, cycle 1 .. cycle 6 (light = the rest of the lap)
    var DEEP_MIN = [50, 40, 30, 20, 10, 5];
    var REM_MIN  = [8, 16, 24, 32, 40, 44];
    var ASLEEP_SECONDS = 4.2; // the whole animation, whatever the night length

    var running = false;
    var reduceMotion = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function planNight(hours) {
      var totalMin = hours * 60;
      var fullCycles = Math.floor(totalMin / CYCLE_MIN);
      var partial = (totalMin % CYCLE_MIN) / CYCLE_MIN; // fraction of the next lap

      var segs = []; // {type, min}
      for (var c = 0; c < fullCycles; c++) {
        var i = Math.min(c, DEEP_MIN.length - 1);
        segs.push({ type: "light", min: CYCLE_MIN - DEEP_MIN[i] - REM_MIN[i] });
        segs.push({ type: "deep",  min: DEEP_MIN[i] });
        segs.push({ type: "rem",   min: REM_MIN[i] });
      }
      if (partial > 0 && segs.length) {
        var j = Math.min(fullCycles, DEEP_MIN.length - 1);
        segs.push({ type: "light", min: partial * (CYCLE_MIN - DEEP_MIN[j] - REM_MIN[j]) });
        segs.push({ type: "deep",  min: partial * DEEP_MIN[j] });
        segs.push({ type: "rem",   min: partial * REM_MIN[j] });
      }
      return { segs: segs, fullCycles: fullCycles };
    }

    function updateReadouts() {
      var hours = parseInt(speedSlider.value, 10);
      var plan = planNight(hours);

      var remTotal = 0;
      plan.segs.forEach(function (s) { if (s.type === "rem") remTotal += s.min; });

      speedLabel.textContent = hours + " h";
      outCycles.textContent = plan.fullCycles;
      outRem.textContent = Math.round(remTotal);
      // wake up during late-night REM and you usually remember something;
      // more cycles = more late REM = more recall. Capped, obviously.
      outRecall.textContent = Math.min(90, 15 + 15 * plan.fullCycles) + "%";
    }

    // build the strip: one div per segment, all width 0 for now
    function buildStrip() {
      while (strip.firstChild) strip.removeChild(strip.firstChild);
      var hours = parseInt(speedSlider.value, 10);
      var plan = planNight(hours);
      plan.segs.forEach(function (s) {
        var d = document.createElement("div");
        d.className = "lab-seg " + s.type;
        d.dataset.share = s.min; // minutes, used to compute widths
        d.dataset.type = s.type;
        strip.appendChild(d);
      });
    }

    function segWidths() {
      // minutes -> px across the strip, proportional
      var total = 0;
      strip.querySelectorAll(".lab-seg").forEach(function (d) {
        total += parseFloat(d.dataset.share);
      });
      var lane = strip.getBoundingClientRect().width;
      return function (min) { return lane * (min / total); };
    }

    function placeRunner(px) {
      // keep the emoji inside the strip's horizontal padding
      var lane = strip.getBoundingClientRect();
      var max = Math.max(0, lane.width - 30);
      var x = Math.min(px, max);
      sleeper.style.transform = "translateX(" + x + "px)";
    }

    function sleep() {
      if (running) return;
      running = true;
      launchBtn.disabled = true;
      buildStrip();

      var segs = Array.prototype.slice.call(strip.querySelectorAll(".lab-seg"));
      var widthOf = segWidths();

      if (reduceMotion) {
        // no animation: show the finished night immediately
        segs.forEach(function (d) {
          d.style.transition = "none";
          d.style.width = widthOf(parseFloat(d.dataset.share)) + "px";
        });
        sleeper.textContent = "\uD83D\uDCAD"; // thought balloon
        placeRunner(1e5);
        running = false;
        launchBtn.disabled = false;
        return;
      }

      var start = null;
      var totalMin = parseFloat(speedSlider.value) * 60;

      function tick(now) {
        if (start === null) start = now;
        var elapsedMin = ((now - start) / 1000 / ASLEEP_SECONDS) * totalMin;

        var drawn = 0;          // minutes fully drawn
        var current = "light";  // stage the sleeper is inside right now
        var boundary = 0;       // px where the current stage starts

        for (var i = 0; i < segs.length; i++) {
          var d = segs[i];
          var min = parseFloat(d.dataset.share);
          var w = widthOf(min);
          var inner = elapsedMin - drawn; // minutes into this stage

          if (inner >= min) {
            // this stage is fully drawn, move on
            d.style.width = w + "px";
            boundary += w;
            drawn += min;
            current = d.dataset.type;
            continue;
          }

          // partially drawn — the sleeper is here
          var frac = Math.max(0, inner / min);
          d.style.width = (w * frac) + "px";
          current = d.dataset.type;
          placeRunner(boundary + w * frac);
          break;
        }

        // the dreamer: asleep in light/deep, thinking hard in REM
        sleeper.textContent = (current === "rem") ? "\uD83D\uDCAD" : "\uD83D\uDE34";

        if (elapsedMin < totalMin) {
          requestAnimationFrame(tick);
        } else {
          sleeper.textContent = "\uD83D\uDCAD";
          placeRunner(strip.getBoundingClientRect().width - 30);
          running = false;
          launchBtn.disabled = false;
        }
      }

      requestAnimationFrame(tick);
    }

    function wakeUp() {
      if (running) return;
      sleeper.textContent = "\uD83D\uDE34";
      strip.querySelectorAll(".lab-seg").forEach(function (d) {
        d.style.width = "0px";
      });
      placeRunner(0);
    }

    speedSlider.addEventListener("input", function () {
      updateReadouts();
      wakeUp();
    });
    launchBtn.addEventListener("click", sleep);
    resetBtn.addEventListener("click", wakeUp);

    // initial state
    buildStrip();
    updateReadouts();
    placeRunner(0);
  }

  /* =========================================================
     PART 2 — the quiz
     ========================================================= */

  var quizRoot = document.getElementById("quizRoot");
  var resultBox = document.getElementById("quizResult");
  var scoreEl = document.getElementById("quizScore");
  var verdictEl = document.getElementById("quizVerdict");
  var retryBtn = document.getElementById("quizRetry");

  var QUESTIONS = [
    {
      q: "How long is one full sleep cycle?",
      opts: ["About 90 minutes", "About 10 minutes", "Exactly 8 hours", "It depends on the moon"],
      answer: 0,
      fb: "About 90 minutes. A night is 4\u20136 laps of the cycle: deep sleep is front-loaded early, and REM grows longer every lap."
    },
    {
      q: "Your most vivid, movie-like dreams happen during\u2026",
      opts: ["Deep sleep (N3)", "REM sleep", "Falling asleep only", "Commuting, ideally"],
      answer: 1,
      fb: "REM sleep: the eyes dart, every muscle switches off, and sleepers woken from it report a story about 8 times out of 10."
    },
    {
      q: "What came out of Mary Shelley\u2019s famous dream of June 1816?",
      opts: ["She forgot it by breakfast", "The novel Frankenstein", "A very good ghost story contest prize", "Nothing \u2014 she never dreamed"],
      answer: 1,
      fb: "She called it a \u201cwaking dream\u201d: the pale student beside the thing he had put together. Frankenstein was published in 1818."
    },
    {
      q: "What does the \u201cmemory janitor\u201d idea say dreams are?",
      opts: ["Messages from spirits", "The brain replaying and filing the day", "Pure random noise with no purpose", "A trick to keep the brain warm"],
      answer: 1,
      fb: "Sleeping rats replayed the day\u2019s maze inside their dreams (Louie & Wilson, 2001). Dreaming may be what filing feels like from inside."
    },
    {
      q: "Why do we forget roughly 95% of our dreams?",
      opts: ["REM memories are saved badly \u2014 the chemistry is off", "We only dream once a year", "Dreams are physically too heavy to store", "The brain deletes them to punish us"],
      answer: 0,
      fb: "During REM the memory-filing chemistry (like norepinephrine) runs low, and dreams are never rehearsed awake \u2014 so the recording never gets filed."
    }
  ];

  if (quizRoot) {

    var answered;
    var score;

    function render() {
      quizRoot.innerHTML = "";
      answered = 0;
      score = 0;
      resultBox.hidden = true;

      QUESTIONS.forEach(function (item, qi) {
        var card = document.createElement("div");
        card.className = "q-card";

        var title = document.createElement("h3");
        title.innerHTML = '<span class="q-num">' + (qi + 1) + '.</span>' + item.q;
        card.appendChild(title);

        var opts = document.createElement("div");
        opts.className = "q-opts";

        var fb = document.createElement("p");
        fb.className = "q-fb";

        item.opts.forEach(function (text, oi) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "q-opt";
          btn.textContent = text;

          btn.addEventListener("click", function () {
            var buttons = opts.querySelectorAll(".q-opt");
            // lock the card after the first pick
            buttons.forEach(function (b) { b.disabled = true; });

            if (oi === item.answer) {
              btn.classList.add("correct");
              fb.textContent = "\u2713 correct \u2014 " + item.fb;
              fb.className = "q-fb show good";
              score++;
            } else {
              btn.classList.add("wrong");
              // also reveal the right one so you learn something
              buttons[item.answer].classList.add("correct");
              fb.textContent = "\u2717 not quite \u2014 " + item.fb;
              fb.className = "q-fb show bad";
            }

            answered++;
            if (answered === QUESTIONS.length) finish();
          });

          opts.appendChild(btn);
        });

        card.appendChild(opts);
        card.appendChild(fb);
        quizRoot.appendChild(card);
      });
    }

    function finish() {
      scoreEl.textContent = score;

      var verdict;
      if (score === 5) {
        verdict = "Perfect score. You officially know more about your own night than most adults. Go tell someone why they can\u2019t act their dreams out.";
      } else if (score >= 3) {
        verdict = "Solid. The three suspects are clearly doing their job. One more read of the night lab and it\u2019s a 5/5.";
      } else {
        verdict = "No worries at all \u2014 everyone forgets everything at 3 a.m. Scroll back to Mary Shelley, then come retry.";
      }
      verdictEl.textContent = verdict;
      resultBox.hidden = false;
      resultBox.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    retryBtn.addEventListener("click", function () {
      render();
      quizRoot.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    render();
  }
})();
