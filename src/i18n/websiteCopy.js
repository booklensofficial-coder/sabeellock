const STORAGE_KEY = 'sabeellock_web_lang';

export function loadWebsiteLanguage(isNative = false) {
  if (isNative) return 'en';
  try {
    return localStorage.getItem(STORAGE_KEY) === 'hinglish' ? 'hinglish' : 'en';
  } catch {
    return 'en';
  }
}

export function saveWebsiteLanguage(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang === 'hinglish' ? 'hinglish' : 'en');
  } catch {
    // Ignore storage restrictions
  }
}

export const WEBSITE_COPY = {
  en: {
    skipToContent: 'Skip to content',
    tagline: 'Every click leads to the way of Allah',
    nav: {
      home: 'Home',
      gallery: 'Gallery',
      wallpapers: 'Wallpapers',
      donate: 'Earn Sadaqah',
      createCustom: '+ Create Custom',
      createShort: '+ Custom',
      privacyShort: 'Privacy & Licenses',
      privacyFull: 'Privacy Policy and Licenses',
      langSwitchButton: 'Hinglish',
      langSwitchAria: 'Switch website content to Hinglish',
      langSwitchToast: 'Website switched to Hinglish',
    },
    wallpapersSection: {
      badge: 'Wallpaper Collection',
      heading: (count) => `All Wallpapers (${count})`,
      subtitle: 'Tap any wallpaper to preview or set it on your lock screen.',
      allCategoryLabel: 'All',
      emptyTitle: 'No wallpapers in this category',
      emptySubtitle: 'Select another filter tab to browse your collection.',
    },
    mission: {
      badge: 'Support the Mission',
      heading: 'Help Keep SabeelLock Alive and Launch on Google Play',
      introBeforeBold: 'On average, a person checks their phone lock screen ',
      introBold: '60 to 100 times a day',
      introAfterBold:
        ' without realizing it. Because the Noble Quran has 6,236 ayahs and SabeelLock places a fresh non-repeating verse on every lock, a normal user naturally covers the entire Quran in roughly 2 to 3 months—just by unlocking their phone. Our mission is to keep this free and bring SabeelLock to Google Play so Muslims everywhere can benefit.',
      hadithIntro: 'Prophet Muhammad (S.A.W.) said:',
      hadithQuote:
        '"Convey from me, even if it is one verse" (Sahih al-Bukhari), and "Charity does not decrease wealth" (Sahih Muslim).',
      bodyAfterHadith:
        'Every small Sadaqah helps keep this project alive, ad-free, and accessible without barriers so every Muslim can receive a reminder of Allah every day.',
      goalStatementTitle: 'Funding Goal: ₹11,700 Needed',
      goalStatementBody:
        'We need ₹11,700 in total to bring SabeelLock to Google Play and keep it running free for everyone. Every single donation—big or small—will be listed transparently on the Donation page, and every supporter’s name along with their Instagram @username will be included inside the SabeelLock app. Please donate to make this happen.',
      apkLabel: 'Your Sabeel on Android',
      apkText:
        'Download the free offline Android app for all 6,236 non-repeating Quran ayahs on every lock, the full 114-Surah Quran reader (Arabic, Transliteration & Hinglish), and a Digital Tasbeeh.',
      apkCta: 'Download Sabeel APK',
      sadaqahEyebrow: 'Sadaqah Jariyah',
      sadaqahPill: '100% Voluntary',
      sadaqahHeading: 'Join Hands to Spread the Quran',
      sadaqahHighlights: [
        'Goal: ₹11,700 needed to launch on Google Play',
        'Every donation is listed on the Donation page',
        'Every donor name + Instagram @username included in the app',
      ],
      sadaqahCta: 'Spread the Quran & Earn Naiki',
      sadaqahSubtext: 'Please donate—even ₹1 via UPI—to help us reach ₹11,700.',
      roadmapBadge: 'Inside the App',
      roadmapHeading: 'Everything Built for Daily Ibadah',
      roadmapSubtitle: '100% offline, accurate, and built without any barrier.',
      upcomingFeatures: [
        {
          title: 'Complete 114-Surah Offline Quran',
          description:
            'Read all 6,236 ayahs offline with Uthmani Arabic, English transliteration, Hinglish meaning, Focus mode, and daily reading streaks.',
        },
        {
          title: '6,236-Ayah Lock Rotation & Tasbeeh',
          description:
            'Every lock shows a random non-repeating ayah until the full Quran completes, alongside a built-in Digital Tasbeeh counter.',
        },
        {
          title: 'No Login, No Ads, No Data Breach',
          description:
            'No accounts, no ads, no tracking, and zero personal data collection. Everything stays 100% free and offline.',
        },
      ],
    },
    donate: {
      backButton: 'Back to Home',
      badge: 'Voluntary Charity (Sadaqah)',
      heading: 'Join Hands in Sadaqah Jariyah to Spread the Quran',
      para1:
        'Most people unlock and check their phone 60 to 100 times every day without realizing it. Because the Noble Quran has 6,236 ayahs and SabeelLock shows a new non-repeating verse on every lock, just checking your phone naturally covers the entire Quran in about 2 to 3 months—without even noticing.',
      hadithBeforeSource: 'The Prophet Muhammad (S.A.W.) reminded us in ',
      hadithSource: 'Sahih Muslim',
      hadithMiddle:
        ' that when a person passes away, their deeds come to an end except for three things, including ',
      hadithCharityBold: 'ongoing charity (Sadaqah Jariyah)',
      hadithAfter:
        ' and beneficial knowledge that continues to benefit people. Every time someone reads even one ayah because you helped keep this app alive, your goodwill remains written for you, multiplied hundreds of times over in the Aakhirah.',
      para3:
        'We need ₹11,700 in total to launch SabeelLock on Google Play and keep it running ad-free. Every single donation is transparently listed below on this Donation page, and we will include every supporter’s name along with their Instagram @username inside the SabeelLock app. Please donate—whether ₹1, ₹51, or whatever your heart intends—to make this happen.',
      goalBoxTitle: 'Goal: ₹11,700 Needed to Make This Happen',
      goalRaisedLabel: (raised, goal) => `₹${raised.toLocaleString('en-IN')} raised of ₹${goal.toLocaleString('en-IN')} target`,
      goalRemainingLabel: (remaining) => `₹${remaining.toLocaleString('en-IN')} remaining`,
      goalPromise:
        '100% Transparent: Every single donation is recorded on this Donation page, and every donor’s name + Instagram @username is featured inside the app.',
      upiNoteTip:
        'Tip: Mention your Name and Instagram @username in the UPI payment note so we can add your credit on the Donation page and inside the app.',
      donorsHeading: 'Every Donation & App Supporters',
      donorsSubheading:
        'Every contributor’s name and Instagram @username will be honored here and inside the SabeelLock app.',
      donorsEmpty:
        'No donations listed yet—be the first to contribute toward our ₹11,700 goal and have your name + Instagram @username featured here and in the app.',
      pillars: [
        {
          title: 'Launch on Google Play Store',
          text: 'Helps cover store publishing so any Muslim anywhere can install SabeelLock safely with one tap.',
        },
        {
          title: 'Complete Offline Quran (114 Surahs)',
          text: 'Includes all 6,236 ayahs offline with Uthmani Arabic, English transliteration, Hinglish meanings, and Focus reading mode.',
        },
        {
          title: 'Zero Ads & Zero Login Forever',
          text: 'Keeps SabeelLock 100% free without distracting ads, forced accounts, or ever touching user privacy.',
        },
      ],
      amountLabel: 'Enter Amount in INR',
      amountHelper:
        'Give whatever amount you wish, or leave blank to decide inside your UPI app.',
      customAny: 'Custom / Any',
      amountPlaceholder: 'Any amount (e.g. 100)',
      payButton: 'Pay Sadaqah',
      noUpiNotice: 'No UPI app found on this phone. Scan the QR code below.',
      qrHeading: 'Or Scan with Any UPI App',
      qrPrefilled: (amt) => `QR pre-filled for ₹${amt}`,
      qrDefault: 'Scan from another phone or tablet',
      qrAlt: 'Scannable SabeelLock UPI QR code',
      qrGenerating: 'Generating QR...',
      qrBottomNote: 'Help this app spread the Quran all over the world.',
    },
    privacy: {
      title: 'Privacy Policy and Licenses',
      effectiveDate: 'Effective December 1, 2026 | SabeelLock',
      closeAria: 'Close privacy policy and licenses',
      closeButton: 'Close',
      s1Title: '1. Zero Data Collection',
      s1Body:
        'SabeelLock does not collect, store, track, sell, or transmit any personal information, analytics, device identifiers, or crash reports. There are no user accounts, email lists, or backend servers.',
      s2Title: '2. Offline Storage and Photos',
      s2BeforeCode: 'The Android app removes the ',
      s2AfterCode:
        ' permission completely. Any photo or custom text you select stays strictly on your device and is saved only in local app storage if you choose to apply it to your lock screen.',
      s3Title: "3. Children's Privacy",
      s3Body:
        'Because this app collects no personal data from any user, no data is collected from children under 13 (or any applicable minimum age in your region).',
      s4Title: '4. Optional Support',
      s4Body:
        'All features in SabeelLock are free with no hidden fees or subscriptions. Donations via the optional QR modal are completely voluntary and handled externally by your own UPI app.',
      s5Title: '5. Font and Asset Licenses',
      s5Items: [
        {
          label: 'Amiri Arabic Font:',
          text: 'SIL Open Font License 1.1 (OFL-1.1).',
        },
        {
          label: 'Outfit Display Font:',
          text: 'SIL Open Font License 1.1 (OFL-1.1).',
        },
        {
          label: 'Wallpapers and App Icon:',
          text: 'Original assets created for this personal project.',
        },
        {
          label: 'Third-Party SDKs:',
          text: 'React, Capacitor, and Lucide Icons only (MIT / ISC licenses). No ad or analytics SDKs.',
        },
      ],
      s6Title: '6. Publisher Information',
      s6BeforeBrand: 'Published by Ayesha Tech Studio (',
      s6AfterBrand: '). For support or privacy inquiries, contact ',
      s6Email: 'ayeshatechstudio@gmail.com',
    },
    notFound: {
      eyebrow: '404: Page Not Found',
      heading: 'This page does not exist',
      body: 'The link you opened could not be found in SabeelLock. Return to the home page to explore our mission, wallpapers, or create your own.',
      cta: 'Back to Home',
    },
  },
  hinglish: {
    skipToContent: 'Content par jaayein',
    tagline: 'Har click Allah ke raaste ki taraf',
    nav: {
      home: 'Home',
      gallery: 'Gallery',
      wallpapers: 'Wallpapers',
      donate: 'Sadaqah Kamayein',
      createCustom: '+ Khud Banayein',
      createShort: '+ Banayein',
      privacyShort: 'Privacy aur Licenses',
      privacyFull: 'Privacy Policy aur Licenses',
      langSwitchButton: 'English',
      langSwitchAria: 'Website content ko English mein badlein',
      langSwitchToast: 'Website Hinglish mein badal gayi',
    },
    wallpapersSection: {
      badge: 'Wallpaper Collection',
      heading: (count) => `Sabhi Wallpapers (${count})`,
      subtitle: 'Kisi bhi wallpaper par tap karke preview dekhein ya lock screen par lagayein.',
      allCategoryLabel: 'Sab',
      emptyTitle: 'Is category mein koi wallpaper nahi hai',
      emptySubtitle: 'Collection dekhne ke liye doosra filter chunein.',
    },
    mission: {
      badge: 'Mission ka Saath Dein',
      heading: 'SabeelLock ko Zinda Rakhne aur Google Play par Laane mein Madad Karein',
      introBeforeBold: 'Aam taur par ek insaan din mein ',
      introBold: '60 se 100 baar',
      introAfterBold:
        ' bina mehsoos kiye apni phone ki lock screen check karta hai. Poore Quran mein 6,236 aayatein hain aur SabeelLock har lock par bina repeat hue ek nayi aayat dikhata hai—is tarah aap rozana sirf phone unlock karte-karte kareeb 2 se 3 mahine mein poora Quran cover kar lete hain. Hamara maqsad isey muft rakhna aur Google Play Store par laana hai taaki har Musalman faida utha sake.',
      hadithIntro: 'Huzoor Muhammad (S.A.W.) ne farmaya:',
      hadithQuote:
        '"Meri taraf se pahunchao, chahe ek hi aayat kyun na ho" (Sahih al-Bukhari), aur "Sadqa maal ko kam nahi karta" (Sahih Muslim).',
      bodyAfterHadith:
        'Har chhota sa Sadaqah is project ko zinda, ad-free aur bina kisi rukawat ke har Musalman tak pahunchane mein madad karta hai, taaki har kisi ko roz Allah ki yaad mil sake.',
      goalStatementTitle: 'Funding Goal: ₹11,700 Ki Zaroorat Hai',
      goalStatementBody:
        'SabeelLock ko Google Play par launch karne aur sabke liye bilkul free chalane ke liye hamein kul ₹11,700 ki zaroorat hai. Har ek donation—chahe chhota ho ya bada—Donation page par clearly mention kiya jayega, aur har donor ka naam unke Instagram @username ke saath SabeelLock app ke andar shamil kiya jayega. Isey poora karne ke liye zaroor donate karein.',
      apkLabel: 'Android par Aapki Sabeel',
      apkText:
        'Free offline Android app download karein jismein har lock par 6,236 bina repeat aayatein, poora 114-Surah Quran (Arabic, Transliteration & Hinglish), aur Digital Tasbeeh shamil hai.',
      apkCta: 'Sabeel APK Download Karein',
      sadaqahEyebrow: 'Sadaqah Jariyah',
      sadaqahPill: '100% Apni Marzi Se',
      sadaqahHeading: 'Quran Phailane ke Liye Haath Badhayein',
      sadaqahHighlights: [
        'Goal: Google Play launch ke liye ₹11,700 ki zaroorat hai',
        'Har ek donation Donation page par mention kiya jayega',
        'Har donor ka naam + Instagram @username app mein shamil hoga',
      ],
      sadaqahCta: 'Quran Phailayein aur Naiki Kamayein',
      sadaqahSubtext: '₹11,700 poora karne ke liye please ₹1 se bhi donate karein.',
      roadmapBadge: 'App ke Features',
      roadmapHeading: 'Rozana Ibadah ke Liye Sab Kuch Ek Jagah',
      roadmapSubtitle: '100% offline, sahi Quran text, aur bina kisi rukawat ke.',
      upcomingFeatures: [
        {
          title: 'Poora 114-Surah Offline Quran',
          description:
            'Uthmani Arabic, English transliteration, aur aasan Hinglish matlab ke saath poore 6,236 ayahs offline padhein—Focus mode aur daily streak ke saath.',
        },
        {
          title: '6,236-Ayah Lock Rotation & Tasbeeh',
          description:
            'Har lock par bina repeat hue ek nayi aayat aati hai jab tak poora Quran na ho jaaye, aur saath mein Digital Tasbeeh bhi hai.',
        },
        {
          title: 'No Login, No Ads, No Data Breach',
          description:
            'Koi account nahi, koi ads nahi, koi tracking nahi, aur zero personal data collection. Sab kuch 100% free aur offline rehta hai.',
        },
      ],
    },
    donate: {
      backButton: 'Home par Wapas',
      badge: 'Neki ka Kaam (Sadaqah)',
      heading: 'Quran Phailane ke Liye Sadaqah Jariyah Mein Shamil Hon',
      para1:
        'Zyadatar log rozana 60 se 100 baar bina soche apna phone unlock aur check karte hain. Quran Shareef mein kul 6,236 aayatein hain aur SabeelLock har lock par bina repeat hue ek nayi aayat dikhata hai—is tarah rozana sirf apna phone check karte-karte aap bina mehsoos kiye kareeb 2 se 3 mahine mein poora Quran mukammal kar sakte hain.',
      hadithBeforeSource: 'Huzoor Muhammad (S.A.W.) ne ',
      hadithSource: 'Sahih Muslim',
      hadithMiddle:
        ' mein yaad dilaya ke jab insaan is duniya se chala jaata hai to uske amal ruk jaate hain siwaye teen cheezon ke, jinmein ',
      hadithCharityBold: 'jari rehne wala sadqa (Sadaqah Jariyah)',
      hadithAfter:
        ' aur woh ilm shamil hai jisse logon ko faida hota rahe. Jab bhi koi aapki madad ki wajah se ek aayat bhi padhega, aapki neki likhi jaati rahegi aur Aakhirah mein uska ajr kai sau guna badhkar milega.',
      para3:
        'SabeelLock ko Google Play par launch karne aur bina ads free chalane ke liye hamein kul ₹11,700 ki zaroorat hai. Har ek donation is Donation page par mention kiya jayega, aur har supporter ka naam unke Instagram @username ke saath SabeelLock app mein bhi shamil kiya jayega. Isey mumkin banane ke liye please dil se donate karein—chahe ₹1 ho, ₹51 ho, ya jo bhi aap chaahein.',
      goalBoxTitle: 'Target: Isey Poora Karne ke Liye ₹11,700 Ki Zaroorat Hai',
      goalRaisedLabel: (raised, goal) => `₹${goal.toLocaleString('en-IN')} mein se ₹${raised.toLocaleString('en-IN')} jama hue`,
      goalRemainingLabel: (remaining) => `₹${remaining.toLocaleString('en-IN')} baaki hain`,
      goalPromise:
        '100% Shaffaf (Transparent): Har ek donation is Donation page par likha jayega, aur har donor ka naam + Instagram @username app ke andar bhi shamil hoga.',
      upiNoteTip:
        'Tip: UPI payment note mein apna Naam aur Instagram @username zaroor likhein taaki hum aapka naam Donation page aur app mein add kar sakein.',
      donorsHeading: 'Har Ek Donation aur App Supporters',
      donorsSubheading:
        'Har madad karne wale ka naam aur Instagram @username yahan aur SabeelLock app mein izzat se shamil kiya jayega.',
      donorsEmpty:
        'Abhi tak koi donation list nahi hua hai—hamare ₹11,700 ke goal mein pehle supporter banein aur apna naam + Instagram @username yahan aur app mein paayein.',
      pillars: [
        {
          title: 'Google Play Store par Launch',
          text: 'Store publishing mein madad karta hai taaki duniya bhar ka koi bhi Musalman ek tap mein SabeelLock safe tareeqe se install kar sake.',
        },
        {
          title: 'Poora Offline Quran (114 Surahs)',
          text: 'Ismein poore 6,236 ayahs offline hain Uthmani Arabic, English transliteration, aasan Hinglish matlab aur Focus reading mode ke saath.',
        },
        {
          title: 'Hamesha Zero Ads aur Zero Login',
          text: 'SabeelLock ko bina ads, bina account banaye aur bina kisi privacy khatre ke 100% free rakhta hai.',
        },
      ],
      amountLabel: 'INR mein Raqam Likhein',
      amountHelper:
        'Jo bhi raqam chahein dein, ya khaali chhod kar seedha apne UPI app mein decide karein.',
      customAny: 'Custom / Koi Bhi',
      amountPlaceholder: 'Koi bhi raqam (jaise 100)',
      payButton: 'Pay Sadaqah',
      noUpiNotice: 'Is phone par koi UPI app nahi mila. Neeche diya QR code scan karein.',
      qrHeading: 'Ya Kisi Bhi UPI App Se Scan Karein',
      qrPrefilled: (amt) => `₹${amt} ke liye QR taiyar hai`,
      qrDefault: 'Doosre phone ya tablet se scan karein',
      qrAlt: 'Scan karne ke liye SabeelLock UPI QR code',
      qrGenerating: 'QR ban raha hai...',
      qrBottomNote: 'Quran ko poori duniya mein phailane ke liye is app ki madad karein.',
    },
    privacy: {
      title: 'Privacy Policy aur Licenses',
      effectiveDate: 'December 1, 2026 se laagu | SabeelLock',
      closeAria: 'Privacy policy aur licenses band karein',
      closeButton: 'Band Karein',
      s1Title: '1. Zero Data Collection',
      s1Body:
        'SabeelLock aapki koi bhi personal jankari, analytics, device ID, ya crash report jama, store, track, sell ya send nahi karta. Ismein koi account, email list ya backend server nahi hai.',
      s2Title: '2. Offline Storage aur Photos',
      s2BeforeCode: 'Android app ',
      s2AfterCode:
        ' permission ko poori tarah hata deta hai. Aap jo bhi photo ya custom text chunte hain woh sirf aapke phone mein rehta hai aur sirf tab local app storage mein save hota hai jab aap lock screen par lagate hain.',
      s3Title: '3. Bachon ki Privacy',
      s3Body:
        'Kyunki yeh app kisi bhi user ka personal data jama nahi karta, 13 saal se kam umr ke bachon (ya kisi bhi umr ke user) ka koi data jama nahi hota.',
      s4Title: '4. Apni Marzi Se Sahayata',
      s4Body:
        'SabeelLock ke sabhi features bilkul muft hain, bina kisi chhupe charge ya subscription ke. Optional QR se madad poori tarah aapki marzi par hai aur aapke apne UPI app se hoti hai.',
      s5Title: '5. Font aur Asset Licenses',
      s5Items: [
        {
          label: 'Amiri Arabic Font:',
          text: 'SIL Open Font License 1.1 (OFL-1.1).',
        },
        {
          label: 'Outfit Display Font:',
          text: 'SIL Open Font License 1.1 (OFL-1.1).',
        },
        {
          label: 'Wallpapers aur App Icon:',
          text: 'Is personal project ke liye banaye gaye original assets.',
        },
        {
          label: 'Third-Party SDKs:',
          text: 'Sirf React, Capacitor aur Lucide Icons (MIT / ISC licenses). Koi ad ya analytics SDK nahi.',
        },
      ],
      s6Title: '6. Publisher ki Jankari',
      s6BeforeBrand: 'Ayesha Tech Studio ke zariye publish kiya gaya (',
      s6AfterBrand: '). Support ya privacy se jude sawalon ke liye sampark karein: ',
      s6Email: 'ayeshatechstudio@gmail.com',
    },
    notFound: {
      eyebrow: '404: Page Nahi Mila',
      heading: 'Yeh page maujood nahi hai',
      body: 'Jo link aapne khola woh SabeelLock mein nahi mila. Home page par wapas jaayein aur mission, wallpapers ya apna custom wallpaper dekhein.',
      cta: 'Home par Wapas Jaayein',
    },
  },
};
