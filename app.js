/**
 * Emerald Garden Nikah — Interactive Logic
 * Plain JavaScript, zero external dependencies.
 */
(function () {
  "use strict";

  var cfg = window.INVITE_CONFIG || {};
  var reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function prefersReducedMotion() {
    return reducedMotionQuery.matches;
  }

  function cleanText(val) {
    return typeof val === "string" ? val.trim() : "";
  }

  /* ------------------------------------------------------------------------
     1. Hydrate Content from config.js
     ------------------------------------------------------------------------ */
  function hydrateFromConfig() {
    if (cfg.pageTitle) {
      document.title = cfg.pageTitle;
    }

    var couple = cfg.couple || {};
    var quran = cfg.quran || {};
    var events = cfg.events || {};
    var nikah = events.nikah || {};
    var walima = events.walima || {};
    var venue = cfg.venue || {};
    var closing = cfg.closing || {};

    var fieldMap = {
      openingKicker: couple.openingKicker,
      openingTitle: couple.openingTitle,
      openingPrompt: couple.openingPrompt,
      invitationIntro: couple.invitationIntro,
      groomName: couple.groomName,
      groomDegree: couple.groomDegree,
      groomHonorific: couple.groomHonorific,
      groomParents: couple.groomParents,
      brideName: couple.brideName,
      brideDegree: couple.brideDegree,
      brideHonorific: couple.brideHonorific,
      brideParents: couple.brideParents,
      invitationWording: couple.invitationWording,

      quranReference: quran.reference,
      quranTranslation: quran.translation,

      nikahTitle: nikah.title,
      nikahDateDisplay: nikah.dateDisplay,
      nikahHijriDate: nikah.hijriDate,
      nikahTimeDisplay: nikah.timeDisplay,
      nikahVenueName: nikah.venueName,
      nikahVenueAddress: nikah.venueAddress,

      walimaTitle: walima.title,
      walimaDateDisplay: walima.dateDisplay,
      walimaHijriDate: walima.hijriDate,
      walimaTimeDisplay: walima.timeDisplay,
      walimaVenueName: walima.venueName,
      walimaVenueAddress: walima.venueAddress,

      venueSectionTitle: venue.sectionTitle,
      venueName: venue.name,
      venueAddressLine1: venue.addressLine1,
      venueAddressLine2: venue.addressLine2,
      venueCoordinates: venue.coordinates,

      duaTamilTitle: closing.duaTamilTitle,
      duaTranslitTa: closing.duaTranslitTa,
      duaTranslitEn: closing.duaTranslitEn,
      duaMeaningTa: closing.duaMeaningTa,
      duaTranslation: closing.duaTranslation
    };

    var nodes = document.querySelectorAll("[data-config]");
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute("data-config");
      if (Object.prototype.hasOwnProperty.call(fieldMap, key) && fieldMap[key] !== undefined) {
        var text = String(fieldMap[key]);
        nodes[i].textContent = text;
        if (!cleanText(text)) {
          nodes[i].classList.add("is-hidden");
        }
      }
    }

    // Quran Ar-Rum 30:21 slot (unbroken RTL text node, never split or animated)
    var quranArabicEl = document.getElementById("quran-arabic");
    var quranSlotNote = document.getElementById("quran-slot-note");
    var verifiedVerse = cleanText(quran.arabicText);
    if (quranArabicEl && quranSlotNote) {
      if (verifiedVerse) {
        quranArabicEl.textContent = verifiedVerse;
        quranSlotNote.classList.add("is-hidden");
      } else {
        quranArabicEl.textContent = "";
        quranArabicEl.classList.add("is-hidden");
        quranSlotNote.classList.remove("is-hidden");
      }
    }

    // Optional Ladies' Seating Note
    var seatingBox = document.getElementById("seating-note-box");
    var seatingText = document.getElementById("seating-note-text");
    var noteVal = cleanText(cfg.ladiesSeatingNote);
    if (seatingBox && seatingText && noteVal) {
      seatingText.textContent = noteVal;
      seatingBox.classList.remove("is-hidden");
    }

    // Closing Dua (unbroken RTL text)
    var duaArabicEl = document.getElementById("closing-dua-arabic");
    if (duaArabicEl && cleanText(closing.duaArabic)) {
      duaArabicEl.textContent = cleanText(closing.duaArabic);
    }

    // Venue Map & Directions
    var mapIframe = document.getElementById("venue-map-iframe");
    var mapFallback = document.getElementById("venue-map-fallback");
    if (mapIframe && cleanText(venue.mapsEmbedUrl)) {
      mapIframe.setAttribute("src", venue.mapsEmbedUrl);
      mapIframe.setAttribute("title", "Map showing " + (venue.name || "Wedding Venue"));
    } else if (mapIframe && mapFallback) {
      mapIframe.classList.add("is-hidden");
      mapFallback.classList.remove("is-hidden");
    }

    var directionsBtn = document.getElementById("directions-btn");
    if (directionsBtn && cleanText(venue.mapsUrl)) {
      directionsBtn.setAttribute("href", venue.mapsUrl);
    }
  }

  /* ------------------------------------------------------------------------
     2. Optional Tap-Gated Nasheed Audio + Mute Toggle
     ------------------------------------------------------------------------ */
  function createAudioController() {
    var audioCfg = cfg.audio || {};
    var src = cleanText(audioCfg.nasheedSrc);
    var muteBtn = document.getElementById("mute-toggle");
    var muteLabel = document.getElementById("mute-label");
    var iconOn = document.getElementById("icon-sound-on");
    var iconOff = document.getElementById("icon-sound-off");

    if (!src || !muteBtn) {
      return {
        startAfterTap: function () {}
      };
    }

    var targetVolume =
      typeof audioCfg.volume === "number" ? Math.min(1, Math.max(0, audioCfg.volume)) : 0.45;
    var startVolume = Math.min(0.04, targetVolume);
    var player = new Audio(src);
    player.loop = true;
    player.preload = "none";
    player.volume = startVolume;

    var isMuted = false;
    var hasStarted = false;
    var fadeComplete = false;
    var fadeTimerId = null;
    var fadeDurationMs = 2800;

    function stopFade() {
      if (fadeTimerId) {
        window.clearInterval(fadeTimerId);
        fadeTimerId = null;
      }
    }

    function beginVolumeRamp() {
      if (fadeComplete || isMuted || fadeTimerId) return;
      var startedAt = Date.now();
      player.volume = startVolume;

      fadeTimerId = window.setInterval(function () {
        if (isMuted) {
          stopFade();
          return;
        }
        var progress = Math.min(1, (Date.now() - startedAt) / fadeDurationMs);
        var eased = Math.pow(progress, 1.7);
        player.volume = Number((startVolume + (targetVolume - startVolume) * eased).toFixed(3));
        if (progress >= 1) {
          player.volume = targetVolume;
          fadeComplete = true;
          stopFade();
        }
      }, 60);
    }

    function startPlaybackWithFade() {
      hasStarted = true;
      player.muted = isMuted;
      player.volume = fadeComplete ? targetVolume : startVolume;

      if (!fadeComplete && typeof player.addEventListener === "function") {
        player.addEventListener("playing", beginVolumeRamp, { once: true });
      }

      var playPromise = player.play();
      if (typeof player.addEventListener !== "function" && !fadeComplete) {
        beginVolumeRamp();
      }
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {});
      }
    }

    function syncMuteUI() {
      muteBtn.setAttribute("aria-pressed", String(isMuted));
      muteBtn.setAttribute("aria-label", isMuted ? "Unmute nasheed audio" : "Mute nasheed audio");
      if (muteLabel) {
        muteLabel.textContent = isMuted ? "Muted" : "Sound On";
      }
      if (iconOn && iconOff) {
        iconOn.classList.toggle("is-hidden", isMuted);
        iconOff.classList.toggle("is-hidden", !isMuted);
      }
    }

    muteBtn.classList.remove("is-hidden");
    syncMuteUI();

    muteBtn.addEventListener("click", function () {
      isMuted = !isMuted;
      player.muted = isMuted;
      if (isMuted) {
        stopFade();
      } else if (!hasStarted) {
        startPlaybackWithFade();
      } else if (!fadeComplete) {
        beginVolumeRamp();
      }
      syncMuteUI();
    });

    return {
      startAfterTap: function () {
        if (hasStarted) return;
        startPlaybackWithFade();
      }
    };
  }

  /* ------------------------------------------------------------------------
     3. Opening: Carved Lattice Archway
     ------------------------------------------------------------------------ */
  function initOpeningArchway(audioCtrl) {
    var overlay = document.getElementById("opening-overlay");
    var openBtn = document.getElementById("open-invite-btn");
    if (!overlay || !openBtn) return;

    document.body.classList.add("is-locked");
    var opened = false;

    function openInvitation() {
      if (opened) return;
      opened = true;

      audioCtrl.startAfterTap();
      overlay.classList.add("is-opening");
      document.body.classList.remove("is-locked");

      var dismissDelay = prefersReducedMotion() ? 50 : 880;
      window.setTimeout(function () {
        overlay.classList.add("is-dismissed");
        overlay.setAttribute("aria-hidden", "true");
      }, dismissDelay);
    }

    openBtn.addEventListener("click", openInvitation);
  }

  /* ------------------------------------------------------------------------
     4. Countdown to the Nikah
     ------------------------------------------------------------------------ */
  function initCountdown() {
    var nikah = (cfg.events && cfg.events.nikah) || {};
    var grid = document.getElementById("countdown-grid");
    var marriedEl = document.getElementById("countdown-married");
    var daysEl = document.getElementById("cd-days");
    var hoursEl = document.getElementById("cd-hours");
    var minsEl = document.getElementById("cd-minutes");
    var secsEl = document.getElementById("cd-seconds");

    if (!grid || !marriedEl || !daysEl || !hoursEl || !minsEl || !secsEl) return;

    var targetMs = Date.parse(nikah.isoDateTime || "");
    if (Number.isNaN(targetMs)) {
      return;
    }

    var timerId = null;

    function pad(n) {
      return n < 10 ? "0" + n : String(n);
    }

    function tick() {
      var diff = targetMs - Date.now();
      if (diff <= 0) {
        grid.classList.add("is-hidden");
        marriedEl.textContent = cleanText(nikah.postNikahMessage) || "Alhamdulillah, married";
        marriedEl.classList.remove("is-hidden");
        if (timerId) {
          window.clearInterval(timerId);
          timerId = null;
        }
        return;
      }

      var totalSeconds = Math.floor(diff / 1000);
      var days = Math.floor(totalSeconds / 86400);
      var hours = Math.floor((totalSeconds % 86400) / 3600);
      var minutes = Math.floor((totalSeconds % 3600) / 60);
      var seconds = totalSeconds % 60;

      daysEl.textContent = pad(days);
      hoursEl.textContent = pad(hours);
      minsEl.textContent = pad(minutes);
      secsEl.textContent = pad(seconds);
    }

    tick();
    timerId = window.setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------------
     5. Unveil Our Wedding Day: Heart-Shaped Scratch Card
     ------------------------------------------------------------------------ */
  function initHeartReveal() {
    var canvas = document.getElementById("heart-scratch-canvas");
    var stage = document.getElementById("heart-reveal-stage");
    var burstLayer = document.getElementById("heart-burst-layer");
    var fallbackBtn = document.getElementById("reveal-fallback-btn");
    var instructionEl = document.getElementById("reveal-instruction");
    if (!canvas) return;

    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var width = canvas.width;
    var height = canvas.height;
    var isDrawing = false;
    var isRevealed = false;
    var moveCount = 0;
    var lastSparkTime = 0;

    function spawnParticle(xPct, yPct, tx, ty, rot, durMs, variant) {
      if (!burstLayer || prefersReducedMotion()) return;
      var el = document.createElement("span");
      el.className = "sparkle-particle sparkle-particle--" + variant;
      el.style.left = xPct + "%";
      el.style.top = yPct + "%";
      el.style.setProperty("--tx", tx + "px");
      el.style.setProperty("--ty", ty + "px");
      el.style.setProperty("--rot", rot + "deg");
      el.style.setProperty("--dur", durMs + "ms");
      burstLayer.appendChild(el);
      window.setTimeout(function () {
        if (el.parentNode) {
          el.parentNode.removeChild(el);
        }
      }, durMs + 60);
    }

    function spawnScratchSparkle(clientX, clientY) {
      if (!burstLayer || prefersReducedMotion()) return;
      var now = Date.now();
      if (now - lastSparkTime < 55 || burstLayer.children.length > 14) return;
      lastSparkTime = now;

      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var xPct = ((clientX - rect.left) / rect.width) * 100;
      var yPct = ((clientY - rect.top) / rect.height) * 100;
      var variants = ["star", "gem", "dot"];
      var variant = variants[moveCount % variants.length];
      var dx = (Math.random() - 0.5) * 44;
      var dy = -12 - Math.random() * 28;
      spawnParticle(xPct, yPct, dx.toFixed(1), dy.toFixed(1), Math.round(Math.random() * 140), 700, variant);
    }

    function spawnUnveilBurst() {
      if (!burstLayer || prefersReducedMotion()) return;
      var variants = ["star", "gem", "dot", "star"];
      var count = 16;
      for (var i = 0; i < count; i++) {
        var angle = (i / count) * Math.PI * 2 + (i % 2) * 0.14;
        var dist = 96 + (i % 3) * 32;
        var tx = Math.cos(angle) * dist;
        var ty = Math.sin(angle) * dist - 8;
        spawnParticle(50, 48, tx.toFixed(1), ty.toFixed(1), (i * 35) % 180, 920 + (i % 3) * 160, variants[i % variants.length]);
      }
    }

    function drawHeartScratchCover() {
      ctx.globalCompositeOperation = "source-over";

      // Clean satin liquid-gold foil without background star grid
      var grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, "#EBD5A0");
      grad.addColorStop(0.28, "#C7A664");
      grad.addColorStop(0.5, "#F2DFB4");
      grad.addColorStop(0.74, "#BD9B58");
      grad.addColorStop(1, "#9B7B3D");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Soft warm champagne sheen at the heart center
      var glow = ctx.createRadialGradient(width * 0.5, height * 0.42, 12, width * 0.5, height * 0.44, 128);
      glow.addColorStop(0, "rgba(255, 252, 242, 0.36)");
      glow.addColorStop(1, "rgba(255, 252, 242, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Clean inviting prompt typography on untouched gold foil
      var cx = width / 2;
      var cy = height / 2 - 6;

      ctx.textAlign = "center";
      ctx.fillStyle = "#165849";
      ctx.font = "700 10px 'Nunito Sans', sans-serif";
      ctx.fillText("GENTLE SWIPE", cx, cy - 22);

      ctx.fillStyle = "#083128";
      ctx.font = "700 19px 'Playfair Display', Georgia, serif";
      ctx.fillText("Rub to Unveil", cx, cy + 4);

      ctx.fillStyle = "#0E4D40";
      ctx.font = "700 12px 'Nunito Sans', sans-serif";
      ctx.fillText("Our Nikah Date", cx, cy + 25);
    }

    function completeReveal() {
      if (isRevealed) return;
      isRevealed = true;
      canvas.classList.add("is-revealed");
      if (stage) {
        stage.classList.add("is-unveiled");
      }
      spawnUnveilBurst();
      if (fallbackBtn) {
        fallbackBtn.classList.add("is-hidden");
      }
      if (instructionEl) {
        instructionEl.textContent = "Mabrook! Our Nikah date is unveiled.";
      }
    }

    function checkClearedRatio() {
      var imgData = ctx.getImageData(65, 65, width - 130, height - 135).data;
      var total = 0;
      var transparent = 0;
      // Stride by 16 pixels (64 bytes) for minimal CPU cost on low-end Android
      for (var i = 3; i < imgData.length; i += 64) {
        total++;
        if (imgData[i] < 64) {
          transparent++;
        }
      }
      if (total > 0 && transparent / total >= 0.38) {
        completeReveal();
      }
    }

    function eraseAt(clientX, clientY) {
      var rect = canvas.getBoundingClientRect();
      var x = ((clientX - rect.left) / rect.width) * width;
      var y = ((clientY - rect.top) / rect.height) * height;

      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();

      spawnScratchSparkle(clientX, clientY);

      moveCount++;
      if (moveCount % 6 === 0) {
        checkClearedRatio();
      }
    }

    drawHeartScratchCover();

    canvas.addEventListener("pointerdown", function (e) {
      if (isRevealed) return;
      isDrawing = true;
      if (stage) {
        stage.classList.add("is-interacting");
      }
      canvas.setPointerCapture(e.pointerId);
      eraseAt(e.clientX, e.clientY);
    });

    canvas.addEventListener("pointermove", function (e) {
      if (!isDrawing || isRevealed) return;
      eraseAt(e.clientX, e.clientY);
    });

    function endDraw() {
      if (!isDrawing || isRevealed) return;
      isDrawing = false;
      checkClearedRatio();
    }

    canvas.addEventListener("pointerup", endDraw);
    canvas.addEventListener("pointercancel", endDraw);

    if (fallbackBtn) {
      fallbackBtn.addEventListener("click", completeReveal);
    }
  }

  /* ------------------------------------------------------------------------
     6. Add to Calendar (.ics download for Nikah & Walima)
     ------------------------------------------------------------------------ */
  function toIcsUtc(date) {
    return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  }

  function escapeIcs(str) {
    return String(str || "")
      .replace(/\\/g, "\\\\")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,")
      .replace(/\r?\n/g, "\\n");
  }

  function buildVevent(uidSuffix, summary, isoDateTime, durationMins, location, description) {
    var startMs = Date.parse(isoDateTime || "");
    if (Number.isNaN(startMs)) return "";

    var start = new Date(startMs);
    var end = new Date(startMs + (durationMins || 90) * 60000);
    var stamp = toIcsUtc(new Date());

    return [
      "BEGIN:VEVENT",
      "UID:emerald-garden-" + uidSuffix + "@nikah.invite",
      "DTSTAMP:" + stamp,
      "DTSTART:" + toIcsUtc(start),
      "DTEND:" + toIcsUtc(end),
      "SUMMARY:" + escapeIcs(summary),
      "LOCATION:" + escapeIcs(location),
      "DESCRIPTION:" + escapeIcs(description),
      "END:VEVENT"
    ].join("\r\n");
  }

  function initCalendarExport() {
    var btn = document.getElementById("add-calendar-btn");
    if (!btn) return;

    btn.addEventListener("click", function () {
      var couple = cfg.couple || {};
      var events = cfg.events || {};
      var nikah = events.nikah || {};
      var walima = events.walima || {};
      var closing = cfg.closing || {};
      var venue = cfg.venue || {};

      var couplePair =
        (couple.groomName || "Groom") + " & " + (couple.brideName || "Bride");

      var nikahLoc =
        [nikah.venueName || venue.name, nikah.venueAddress || venue.addressLine1]
          .filter(Boolean)
          .join(", ");
      var walimaLoc =
        [walima.venueName || venue.name, walima.venueAddress || venue.addressLine1]
          .filter(Boolean)
          .join(", ");

      var vevents = [
        buildVevent(
          "nikah",
          (nikah.title || "Nikah") + " — " + couplePair,
          nikah.isoDateTime,
          nikah.durationMinutes,
          nikahLoc,
          (nikah.hijriDate ? "Hijri Date: " + nikah.hijriDate + ". " : "") +
            (couple.invitationWording || "")
        ),
        buildVevent(
          "walima",
          (walima.title || "Walima") + " — " + couplePair,
          walima.isoDateTime,
          walima.durationMinutes,
          walimaLoc,
          couple.invitationWording || ""
        )
      ].filter(Boolean);

      if (vevents.length === 0) return;

      var icsContent = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Emerald Garden Nikah//Invitation//EN",
        "CALSCALE:GREGORIAN",
        vevents.join("\r\n"),
        "END:VCALENDAR"
      ].join("\r\n");

      var blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = cleanText(closing.calendarFileName) || "nikah-walima-invitation.ics";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
    });
  }

  /* ------------------------------------------------------------------------
     7. WhatsApp Share Link
     ------------------------------------------------------------------------ */
  function initWhatsAppShare() {
    var shareBtn = document.getElementById("whatsapp-share-btn");
    if (!shareBtn) return;

    var couple = cfg.couple || {};
    var events = cfg.events || {};
    var nikah = events.nikah || {};
    var walima = events.walima || {};
    var closing = cfg.closing || {};

    var lines = [
      cleanText(closing.whatsappGreeting) || "Assalamu Alaikum!",
      "",
      (couple.groomName || "[Groom]") + " & " + (couple.brideName || "[Bride]"),
      "",
      "Nikah: " +
        [nikah.dateDisplay, nikah.hijriDate, nikah.timeDisplay, nikah.venueName]
          .filter(Boolean)
          .join(" | "),
      "Walima: " +
        [walima.dateDisplay, walima.timeDisplay, walima.venueName]
          .filter(Boolean)
          .join(" | ")
    ];

    if (window.location && /^https?:/.test(window.location.href)) {
      lines.push("", "Invitation link: " + window.location.href);
    }

    var url = "https://wa.me/?text=" + encodeURIComponent(lines.join("\n"));
    shareBtn.setAttribute("href", url);
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  hydrateFromConfig();
  var audioCtrl = createAudioController();
  initOpeningArchway(audioCtrl);
  initCountdown();
  initHeartReveal();
  initCalendarExport();
  initWhatsAppShare();
})();
