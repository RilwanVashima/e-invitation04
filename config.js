/**
 * Emerald Garden Nikah — Single-File Invitation Configuration
 * -----------------------------------------------------------
 * Update only this file with your verified couple details,
 * Quran verse text (Ar-Rum 30:21), Nikah & Walima dates,
 * Hijri dates, venue maps, optional ladies' seating note,
 * and optional nasheed audio file.
 */
window.INVITE_CONFIG = {
  pageTitle: "Nikah Invitation | A. Mohamed Rilwan & M. Vashima Parvin",

  couple: {
    openingKicker: "WITH THE BLESSINGS OF ALLAH",
    openingTitle: "Nikah Invitation",
    openingPrompt: "You are invited",
    invitationIntro: "With gratitude to Allah (SWT), the families of",
    groomName: "A. Mohamed Rilwan",
    groomDegree: ", B.Tech(IT)., (MBA.),",
    groomHonorific: "their son",
    groomParents: "A. Abdul Nazar & A. Noorjahan",
    brideName: "M. Vashima Parvin",
    brideDegree: ", M.A.(Tamil),",
    brideHonorific: "their daughter",
    brideParents: "A. H. A. Mohammed Ali & M. Bajiriya Begum",
    invitationWording:
      "Request the honour of your presence and prayers as we unite in the sacred bond of Nikah, followed by Walima."
  },

  quran: {
    // Paste your verified Arabic text for Surah Ar-Rum 30:21 below.
    // Leave "" to keep the placeholder slot visible until you add it.
    arabicText: "",
    translation:
      "\"And of His signs is that He created for you from yourselves mates that you may find tranquility in them; and He placed between you affection and mercy.\"",
    reference: "Surah Ar-Rum (30:21)"
  },

  events: {
    nikah: {
      title: "Nikah",
      dayOfWeek: "SUNDAY",
      dayNumber: "21",
      monthYear: "March 2027",
      dateDisplay: "Sunday, March 21, 2027",
      hijriDate: "12th Shawwal Hijri 1448",
      timeDisplay: "11:30 AM onwards",
      venueName: "Al Matharasathul Hamidia Valagam",
      venueAddress: "New Street, Thopputhurai",
      // ISO 8601 timestamp with timezone offset (drives countdown & Add to Calendar)
      isoDateTime: "2027-03-21T11:30:00+05:30",
      durationMinutes: 90,
      postNikahMessage: "Alhamdulillah, married"
    },
    walima: {
      title: "Walima",
      dayOfWeek: "SUNDAY",
      dayNumber: "21",
      monthYear: "March 2027",
      dateDisplay: "Sunday, March 21, 2027",
      hijriDate: "12th Shawwal Hijri 1448",
      timeDisplay: "12:30 PM onwards",
      venueName: "Al Matharasathul Hamidia Valagam",
      venueAddress: "New Street, Thopputhurai",
      isoDateTime: "2027-03-21T12:30:00+05:30",
      durationMinutes: 120
    }
  },

  // Optional ladies' seating / pardah note. Set to "" to hide this block completely.
  ladiesSeatingNote: "",

  venue: {
    sectionTitle: "Venue & Directions",
    name: "Al Matharasathul Hamidia Valagam",
    addressLine1: "New Street, Thopputhurai",
    addressLine2: "Vedaranyam Taluk, Nagapattinam District, Tamil Nadu - 614809",
    coordinates: "10.406528, 79.851263",
    // Direct link opened by the "Get Directions" button
    mapsUrl: "https://maps.app.goo.gl/FUNLpXbV3V2TQG1Z9?g_st=awb",
    // Google Maps embed URL with named venue pinpoint at exact GPS coordinates
    mapsEmbedUrl:
      "https://maps.google.com/maps?q=10.406528,79.851263+(Al+Matharasathul+Hamidia+Valagam)&ll=10.406528,79.851263&t=&z=18&ie=UTF8&iwloc=A&output=embed"
  },

  closing: {
    duaTamilTitle: "நபிகள் நாயகம் (ஸல்) அவர்கள் மணமக்களை வாழ்த்திய துஆ:",
    duaArabic: "بَارَكَ اللهُ لَكَ، وَبَارَكَ عَلَيْكَ، وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ",
    duaTranslitTa: "\"பாரக்கல்லாஹு லக்க, வபாரக்க அலைக்க, வஜமஅ பைனகுமா ஃபீ கைர்.\"",
    duaTranslitEn: "\"Baarakallaahu laka wa baaraka 'alayka wa jama'a baynakumaa fi-khayr.\"",
    duaMeaningTa:
      "அகத்திலும், புறத்திலும் அல்லாஹ் உமக்கு பரக்கத் (அருள்வளம்) செய்வானாக! உங்கள் இருவருக்கும் அபிவிருத்தி செய்வானாக! நல்ல விஷயங்களில் உங்கள் இருவரையும் பரிபூரண நட்புடன் ஒன்றிணைந்து வாழச் செய்வானாக... ஆமீன்!",
    duaTranslation:
      "\"May Allah bless you, send blessings upon you, and unite both of you in goodness... Ameen!\"",
    calendarFileName: "nikah-walima-invitation.ics",
    whatsappGreeting: "Assalamu Alaikum! You are warmly invited to the Nikah & Walima."
  },

  audio: {
    // Optional: place your nasheed file in assets/audio/ (e.g. "assets/audio/nasheed.mp3").
    // Leave "" for no audio (no sound plays and the mute button stays hidden).
    nasheedSrc: "assets/audio/background-music.mp3",
    volume: 0.45
  }
};
