// CropWise AI — Multi-Language & Low-Literacy Visual Dictionary
// Supports English & Hindi / Regional Pictorial Mode with simple terms & audio guides

export const translations = {
  en: {
    appTitle: "CropWise AI",
    disclaimer: "This tool narrows down likely causes and suggests a starting strategy. It is not a substitute for a soil test or a licensed agronomist.",
    audioNotice: "Click the 🔊 speaker button anywhere to hear instructions spoken aloud.",
    nav: {
      beginner: "Beginner Triage",
      workspace: "Intermediate Field Workspace",
      history: "Session History",
      login: "Sign In",
      logout: "Sign Out"
    },
    beginner: {
      step1Title: "Tell Us About Your Field",
      step1Desc: "Select crop, field size in acres, and location. Optionally attach a leaf photo.",
      step2Title: "Soil Test Status",
      step2Desc: "Do you have lab soil test values?",
      step3Title: "AI Visual Triage",
      step3Desc: "Analyzing symptoms & running agronomic rules...",
      step4Title: "Triage & Candidate Causes",
      step4Desc: "Ranked list of candidate field issues",
      step5Title: "Fertilizer Dosage Action Plan",
      step5Desc: "Step-by-step application schedule"
    },
    triage: {
      honestyTitle: "Why we can't be more specific",
      honestyBody: "A leaf photo shows visual symptoms, not soil chemistry. Nitrogen deficiency, drought, and early fungal infections manifest similarly on leaf blades.",
      whatConfirmsTitle: "What would tell us more:",
      suggestedStartTitle: "Suggested Starting Point:"
    },
    workspace: {
      title: "Field Advisory Workspace",
      inputSourceManual: "Manual Entry",
      inputSourceSoilTest: "Soil Test Measured",
      inputSourceEstimate: "AI Estimated",
      warningFlag: "⚠️ Downstream outputs depend on AI estimates. Soil test recommended for high confidence.",
      showMath: "Show Formula Math",
      compareStrategies: "Side-by-Side Strategy Comparison"
    }
  },
  hi: {
    appTitle: "क्रॉपवाइज़ एआई (CropWise AI)",
    disclaimer: "यह उपकरण संभावित कारणों को सीमित करता है और शुरुआती रणनीति का सुझाव देता है। यह मिट्टी परीक्षण का विकल्प नहीं है।",
    audioNotice: "बोलकर सुनने के लिए 🔊 स्पीकर बटन पर क्लिक करें।",
    nav: {
      beginner: "फसल जाँच (Beginner)",
      workspace: "खेत सलाहकार (Workspace)",
      history: "पुराना रिकॉर्ड (History)",
      login: "लॉग इन (Sign In)",
      logout: "लॉग आउट (Sign Out)"
    },
    beginner: {
      step1Title: "अपने खेत की जानकारी दें",
      step1Desc: "अपनी फसल, एकड़ और स्थान चुनें। पत्ती की फोटो भी अपलोड कर सकते हैं।",
      step2Title: "मिट्टी जांच रिपोर्ट",
      step2Desc: "क्या आपके पास लैब मिट्टी जांच रिपोर्ट है?",
      step3Title: "एआई विश्लेषण जारी है...",
      step3Desc: "लक्षणों का विश्लेषण और उर्वरक नियम लागू किए जा रहे हैं...",
      step4Title: "जांच परिणाम और संभावित कारण",
      step4Desc: "संभावित कारणों की सूची",
      step5Title: "उर्वरक की सही मात्रा (खाद योजना)",
      step5Desc: "कदम दर कदम खाद डालने का समय और मात्रा"
    },
    triage: {
      honestyTitle: "हम अधिक सटीक क्यों नहीं हो सकते:",
      honestyBody: "पत्ती की फोटो केवल बाहरी लक्षण दिखाती है, मिट्टी का रसायन नहीं। नाइट्रोजन की कमी, सूखा और पत्ती के रोग दिखने में एक जैसे होते हैं।",
      whatConfirmsTitle: "पुष्टि के लिए क्या आवश्यक है:",
      suggestedStartTitle: "सुझाई गई शुरुआती खाद:"
    },
    workspace: {
      title: "खेत सलाहकार प्रणाली",
      inputSourceManual: "मैनुअल प्रविष्टि",
      inputSourceSoilTest: "मिट्टी जांच से",
      inputSourceEstimate: "एआई अनुमानित",
      warningFlag: "⚠️ परिणाम एआई अनुमान पर आधारित हैं। सटीक सलाह के लिए मिट्टी जांच कराएं।",
      showMath: "गणित का हिसाब देखें",
      compareStrategies: "खाद रणनीतियों की तुलना"
    }
  }
};

export function getTranslation(lang = 'en', path = '') {
  const keys = path.split('.');
  let current = translations[lang] || translations.en;
  for (const k of keys) {
    if (current && current[k] !== undefined) {
      current = current[k];
    } else {
      return path;
    }
  }
  return current;
}
