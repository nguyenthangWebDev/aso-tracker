// टॉप चार्ट्स पेज (/top-charts/**) और होम टीज़र। Placeholders fmt() से भरे जाते हैं।
import type { Messages } from '../types';

export const charts: Messages['charts'] = {
  fallbackTitle: 'टॉप चार्ट्स',
  hub: {
    metaTitle: 'देश और कैटेगरी के हिसाब से App Store और Google Play टॉप चार्ट्स',
    metaDescription:
      '{countries} देशों और {categories} कैटेगरीज़ में App Store और Google Play के रोज़ाना टॉप फ़्री, टॉप पेड और टॉप ग्रॉसिंग चार्ट्स, पिछले दिन के मुकाबले बदलाव के साथ।',
    eyebrow: 'टॉप चार्ट्स',
    title: 'App Store और Google Play टॉप चार्ट्स',
    intro: '{countries} देशों और {categories} कैटेगरीज़ में टॉप फ़्री, पेड और ग्रॉसिंग — रोज़ अपडेट, सबसे बड़े बदलाव हाइलाइट के साथ।',
    rightNow: 'अभी {chart} · {store} {country}',
    fullTop: 'पूरा टॉप 100 →',
  },
  country: {
    metaTitle: '{country} में {store} टॉप चार्ट्स — हर कैटेगरी',
    metaDescription: '{country} में आज के {store} टॉप फ़्री, टॉप पेड और टॉप ग्रॉसिंग चार्ट्स, {categories} कैटेगरीज़ के लिए, रोज़ाना बदलावों के साथ।',
    title: '{store} टॉप चार्ट्स',
    otherStore: '{country} में {store} →',
    noData: 'अभी कोई डेटा नहीं',
  },
  chart: {
    headline: '{country} में {store} पर {chart} {what}',
    allApps: 'ऐप्स',
    metaTitle: 'आज के {headline}',
    metaDescription:
      '{country} में {store} पर आज की {chart} {category} रैंकिंग: सभी 100 पोज़िशन, रोज़ाना बदलाव और नई एंट्रीज़। हर दिन अपडेट।',
    title: '{chart} {what}',
    updated: '{date} को अपडेट · तीर पिछले दिन से तुलना दिखाते हैं',
    collectedDaily: 'दिन में एक बार जुटाया जाता है',
    chartTypeNav: 'चार्ट टाइप',
    sameChartOn: '{store} पर यही चार्ट →',
    ranking: 'रैंकिंग',
    noPaid: 'Google Play इस कैटेगरी और देश के लिए टॉप पेड चार्ट पब्लिश नहीं करता।',
    noData: 'इस चार्ट का अभी कोई डेटा नहीं है। चार्ट्स दिन में एक बार जुटाए जाते हैं।',
    climbers: 'आज सबसे ज़्यादा ऊपर चढ़े',
    otherCategories: 'दूसरी कैटेगरीज़',
    otherCountries: 'दूसरे देश',
    ctaTitle: 'क्या आपका ऐप इस लिस्ट में है?',
    ctaBody: 'इसकी कीवर्ड रैंकिंग और कॉम्पिटिटर्स को हर दिन ट्रैक करें — बीटा के दौरान मुफ़्त।',
    ctaButton: 'अपना ऐप ट्रैक करें — मुफ़्त',
  },
  teaser: {
    title: 'टॉप चार्ट्स',
    updated: '{date} को अपडेट',
    storeLabel: 'स्टोर',
    chartLabel: 'चार्ट',
    categoryLabel: 'कैटेगरी',
    countryLabel: 'देश',
    noPaid: 'Google Play इस कैटेगरी और देश के लिए टॉप पेड चार्ट पब्लिश नहीं करता।',
    noData: 'इस चयन के लिए अभी कोई चार्ट डेटा नहीं है। चार्ट्स दिन में एक बार जुटाए जाते हैं।',
    seeFull: 'पूरा टॉप {n} देखें →',
    source: 'स्रोत: पब्लिक {store} चार्ट्स। तीर पिछले दिन से तुलना दिखाते हैं। Apple या Google से संबद्ध नहीं।',
  },
  list: {
    new: 'नया',
    track: 'ट्रैक करें',
    trackTitle: '{name} के कीवर्ड रैंक ट्रैक करें',
  },
};
