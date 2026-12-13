/**
 * ============================================================================
 *  MANAKAMANA AGRITECH — SITE CONFIG
 *  Every word on the website, every contact detail and every image name lives
 *  here. Edit this file, save, rebuild (`npm run build`). Nothing else needed.
 *
 *  Text is written as { en: 'English', ne: 'नेपाली' }. Keep both filled in.
 *  Anything marked TODO is information we do not have yet. It is NOT shown on
 *  the site until you replace it.
 * ============================================================================
 */

// ---------------------------------------------------------------------------
// Contact & business details
// ---------------------------------------------------------------------------
const contact = {
  companyName: 'Manakamana Agritech Pvt. Ltd.',
  emblemName: 'Shree Manakamana Agritech Pvt. Ltd.',
  phone: '+977 9801069699', // shown on the site
  phoneHref: 'tel:+9779801069699',
  whatsapp: '9779801069699', // digits only, used for wa.me links
  email: 'manakamanaagritech@gmail.com',
  facebook: 'https://www.facebook.com/manakamanaagritech/',
  messenger: 'https://m.me/manakamanaagritech',
  address: {
    en: 'Dibyanagar, Chitwan (Bharatpur), Nepal',
    ne: 'दिव्यनगर, चितवन (भरतपुर), नेपाल',
  },
  // Used for Google Maps embed and schema.org data.
  locality: 'Bharatpur',
  region: 'Chitwan',
  country: 'NP',
  mapQuery: 'Dibyanagar, Bharatpur, Chitwan, Nepal',
  // Free account at formspree.io (sign up with the email above) gives an ID like "xyzabcd".
  // Leave empty until then: chat inquiries still go to WhatsApp, the form opens the email app.
  formspreeId: '',
};

// ---------------------------------------------------------------------------
// Search engines & sharing
// ---------------------------------------------------------------------------
const seo = {
  siteUrl: 'https://manakamanaagritech.com.np',
  title: {
    en: 'Manakamana Agritech | Organic Fertilizer Manufacturer in Chitwan, Nepal',
    ne: 'मनकामना एग्रीटेक | चितवन, नेपालका जैविक मल उत्पादक',
  },
  description: {
    en: 'Manakamana Agritech makes 100% organic fertilizers in Dibyanagar, Chitwan: organic phosphate, organic carbon and bone meal, crop-tested by NARC. For farmers, dealers, distributors and bulk buyers across Nepal.',
    ne: 'मनकामना एग्रीटेकले दिव्यनगर, चितवनमा शतप्रतिशत जैविक मल बनाउँछ: अर्गानिक फस्फेट, अर्गानिक कार्बन र बोन मिल, नार्कबाट बाली परीक्षण गरिएको। नेपालभरका किसान, डिलर, वितरक र थोक खरिदकर्ताका लागि।',
  },
  ogImage: '/og-image.jpg',
  themeColor: '#1E4D2B',
};

// ---------------------------------------------------------------------------
// Header & menu
// ---------------------------------------------------------------------------
const nav = {
  links: [
    { id: 'home', label: { en: 'Home', ne: 'गृहपृष्ठ' } },
    { id: 'products', label: { en: 'Products', ne: 'उत्पादनहरू' } },
    { id: 'about', label: { en: 'About', ne: 'हाम्रो बारेमा' } },
    { id: 'why-organic', label: { en: 'Why Organic', ne: 'किन जैविक' } },
    { id: 'gallery', label: { en: 'Gallery', ne: 'ग्यालरी' } },
    { id: 'contact', label: { en: 'Contact', ne: 'सम्पर्क' } },
  ],
  contactButton: { en: 'Contact Us', ne: 'सम्पर्क गर्नुहोस्' },
  menuLabel: { en: 'Menu', ne: 'मेनु' },
  menuOpen: { en: 'Open menu', ne: 'मेनु खोल्नुहोस्' },
  menuClose: { en: 'Close menu', ne: 'मेनु बन्द गर्नुहोस्' },
  langSwitch: { en: 'नेपाली', ne: 'EN' },
  langSwitchLabel: { en: 'नेपालीमा हेर्नुहोस्', ne: 'View in English' },
  skipToContent: { en: 'Skip to content', ne: 'मुख्य सामग्रीमा जानुहोस्' },
};

// ---------------------------------------------------------------------------
// Hero (the emblem-into-water intro)
// ---------------------------------------------------------------------------
const hero = {
  kicker: { en: 'Organic fertilizers · Made in Chitwan, Nepal', ne: 'जैविक मल · चितवन, नेपालमा निर्मित' },
  headline: { en: 'Nourish the Soil. Naturally.', ne: 'माटोलाई पोषण दिऔँ, प्राकृतिक रूपमा।' },
  cta: { en: 'Explore Products', ne: 'उत्पादनहरू हेर्नुहोस्' },
  // First view: one line about the company and three quick facts (all from the copy below).
  about: {
    en: 'Manakamana Agritech makes organic phosphate, organic carbon and bone meal fertilizers in Dibyanagar, Chitwan, from manure, crop residue and natural minerals.',
    ne: 'मनकामना एग्रीटेकले दिव्यनगर, चितवनमा गोबर, बालीका अवशेष र प्राकृतिक खनिजबाट अर्गानिक फस्फेट, अर्गानिक कार्बन र बोन मिल मल बनाउँछ।',
  },
  facts: [
    { en: 'Crop-tested by NARC', ne: 'नार्कबाट बाली परीक्षण' },
    { en: 'In use on farms for 6–7 years', ne: '६–७ वर्षदेखि खेतमा प्रयोग' },
    { en: '100% organic, made in Chitwan', ne: 'शतप्रतिशत जैविक, चितवनमा निर्मित' },
  ],
  factsLabel: { en: 'Quick facts', ne: 'छोटो जानकारी' },
  // Shown over the new soil once the roots have grown.
  closing: { en: "The strength of Manakamana Agritech's organic fertilizer, the growth of every harvest.", ne: 'मनकामना एग्रीटेकको जैविक मलको शक्ति, कृषि उत्पादनमा उन्नति' },
  skipIntro: { en: 'Skip intro', ne: 'परिचय छोड्नुहोस्' },
  scrollCue: { en: 'Scroll', ne: 'तल जानुहोस्' },
};

// ---------------------------------------------------------------------------
// Problem
// Stats: real, sourced figures. To change one, edit value/label and keep the
// source link. Set value: null to hide a counter.
// ---------------------------------------------------------------------------
const problem = {
  eyebrow: { en: 'The problem', ne: 'समस्या' },
  heading: { en: "Chemical fertilizers are exhausting Nepal's soil.", ne: 'रासायनिक मलले नेपालको माटो थाकिरहेको छ।' },
  body: {
    en: 'Year after year of urea and DAP without compost has stripped organic matter from our fields. Soil with little organic matter holds less water, feeds fewer microbes and needs more fertilizer for the same harvest. Nepal makes no chemical fertilizer of its own, so every bag is imported, and shortages arrive right when paddy needs it most.',
    ne: 'कम्पोस्टबिना वर्षौँसम्म युरिया र डीएपी हाल्दा हाम्रा खेतको माटोबाट जैविक पदार्थ घट्दै गएको छ। जैविक पदार्थ कम भएको माटोले पानी कम थाम्छ, सूक्ष्म जीवाणु कम पाल्छ र उही उत्पादनका लागि झन् धेरै मल माग्छ। नेपालमा रासायनिक मल उत्पादन हुँदैन, त्यसैले हरेक बोरा आयात हुन्छ, र धान रोप्ने बेलामै मलको अभाव हुन्छ।',
  },
  stats: [
    {
      value: 60,
      suffix: '%',
      label: { en: "of Nepal's soils are low in organic matter", ne: 'नेपालको माटोमा जैविक पदार्थ कम छ' },
      source: 'https://www.nepjol.info/index.php/NARJ/article/view/80627/61739',
    },
    {
      value: 100,
      suffix: '%',
      label: { en: 'of chemical fertilizer is imported. Nepal makes none', ne: 'रासायनिक मल आयातमा निर्भर, नेपालमा उत्पादन शून्य' },
      source: 'https://kathmandupost.com/national/2020/09/03/nepal-s-fertiliser-conundrum-governments-ponder-over-it-every-paddy-season-and-then-forget-after-harvest',
    },
    {
      value: 700000,
      suffix: '+',
      label: { en: 'tonnes of fertilizer needed every year', ne: 'टन मल हरेक वर्ष चाहिन्छ' },
      source: 'https://kathmandupost.com/national/2021/08/27/chemical-fertiliser-shortage-is-a-perennial-problem-it-stems-from-multiple-factors',
    },
  ],
  sourceLabel: { en: 'Source', ne: 'स्रोत' },
};

// ---------------------------------------------------------------------------
// Solution
// ---------------------------------------------------------------------------
const solution = {
  eyebrow: { en: 'Our answer', ne: 'हाम्रो समाधान' },
  heading: { en: 'We found a better way: back to nature.', ne: 'हामीले राम्रो बाटो भेट्यौँ: प्रकृतितिर फर्किने।' },
  body: {
    en: 'In Dibyanagar, Chitwan, we turn manure, crop residue and natural minerals into fertilizer that feeds the soil as well as the plant. Each bag carries the nutrient a crop needs plus the organic carbon and microbial life that chemical fertilizer leaves out. Our fertilizers have been used on farms for six to seven years and are crop-tested by NARC, the Nepal Agricultural Research Council.',
    ne: 'दिव्यनगर, चितवनमा हामी गोबर, बालीका अवशेष र प्राकृतिक खनिजलाई यस्तो मलमा बदल्छौँ जसले बिरुवालाई मात्र होइन, माटोलाई पनि पोषण दिन्छ। हरेक बोरामा बालीलाई चाहिने पोषक तत्वसँगै रासायनिक मलमा नहुने जैविक कार्बन र सूक्ष्म जीवाणु हुन्छन्। हाम्रो मल ६–७ वर्षदेखि खेतबारीमा प्रयोग हुँदै आएको छ र नार्क (नेपाल कृषि अनुसन्धान परिषद्) बाट बाली परीक्षण गरिएको छ।',
  },
  points: [
    { en: 'Crop-tested by NARC', ne: 'नार्कबाट बाली परीक्षण' },
    { en: 'In use on farms for 6–7 years', ne: '६–७ वर्षदेखि खेतमा प्रयोग' },
    { en: 'Made from local organic material', ne: 'स्थानीय जैविक कच्चा पदार्थबाट निर्मित' },
  ],
  slogan: { en: "The strength of Manakamana Agritech's organic fertilizer, the growth of every harvest.", ne: 'मनकामना एग्रीटेकको जैविक मलको शक्ति, कृषि उत्पादनमा उन्नति' },
};

// ---------------------------------------------------------------------------
// Feature grid (icon names are from lucide.dev)
// ---------------------------------------------------------------------------
const features = [
  { icon: 'Leaf', title: { en: '100% Organic', ne: 'शतप्रतिशत जैविक' }, text: { en: 'No synthetic chemicals, only natural inputs.', ne: 'कुनै कृत्रिम रसायन छैन, प्राकृतिक कच्चा पदार्थ मात्र।' } },
  { icon: 'Sprout', title: { en: 'Improves Soil Health', ne: 'माटोको स्वास्थ्य सुधार' }, text: { en: 'Builds organic matter so soil stays fertile for seasons, not weeks.', ne: 'जैविक पदार्थ थपेर माटोलाई हप्ता होइन, सिजनौँसम्म उर्वर राख्छ।' } },
  { icon: 'Microscope', title: { en: 'Boosts Microbial Activity', ne: 'सूक्ष्म जीवाणु बढाउँछ' }, text: { en: 'Feeds the soil microbes that make nutrients available to roots.', ne: 'जरालाई पोषक तत्व उपलब्ध गराउने सूक्ष्म जीवाणुलाई खुराक दिन्छ।' } },
  { icon: 'ShieldCheck', title: { en: 'Safe for Farmers & Livestock', ne: 'किसान र पशुका लागि सुरक्षित' }, text: { en: 'Safe to handle, with no toxic run-off into ponds or wells.', ne: 'छुन सुरक्षित, पोखरी वा इनारमा विषालु बहाव हुँदैन।' } },
  { icon: 'MapPin', title: { en: 'Made in Nepal', ne: 'नेपालमै निर्मित' }, text: { en: 'Produced in Dibyanagar, Chitwan, close to the farms it serves.', ne: 'दिव्यनगर, चितवनमा उत्पादित, खेतबारीकै नजिक।' } },
  { icon: 'Recycle', title: { en: 'Eco-friendly Production', ne: 'वातावरणमैत्री उत्पादन' }, text: { en: 'Turns manure and farm waste into a resource instead of pollution.', ne: 'गोबर र खेतीका फोहोरलाई प्रदूषण होइन, स्रोत बनाउँछ।' } },
];
const featuresSection = {
  eyebrow: { en: 'Why farmers choose us', ne: 'किसानले किन रोज्छन्' },
  heading: { en: 'Six things every bag does for your field.', ne: 'हरेक बोराले तपाईंको खेतका लागि गर्ने छ काम।' },
};

// ---------------------------------------------------------------------------
// Products. Pack sizes: list of strings, or 'TODO' when unknown (the site then
// says "Ask us for pack sizes"). Application rates come from our brochure.
// 1 kattha ≈ 338 m², 1 ropani ≈ 508 m².
// ---------------------------------------------------------------------------
const rate = (en, ne) => ({ en, ne });
const products = [
  {
    id: 'phosphate',
    image: 'pack-phosphate',
    imageFit: 'contain', // packshot: show the whole bag
    name: { en: 'Organic Phosphate Fertilizer', ne: 'अर्गानिक फस्फेट मल' },
    brandName: { en: 'Manakamana Agri Mal Phosphorus', ne: 'मनकामना एग्रीमल फस्फोरस' },
    short: { en: 'Natural phosphorus for strong roots, flowering and fruiting.', ne: 'बलियो जरा, फूल र फलका लागि प्राकृतिक फस्फोरस।' },
    description: {
      en: 'A 100% organic fertilizer with 10–14% phosphorus, the nutrient most farmers buy chemical DAP for. Alongside phosphorus it carries nitrogen, potassium, calcium, iron, zinc and plenty of organic carbon, so it builds soil fertility the way well-rotted manure does while steadily cutting how much fertilizer each season needs. Available as granules or powder.',
      ne: '१०–१४% फस्फोरस भएको शतप्रतिशत जैविक मल, जुन पोषक तत्वका लागि धेरै किसान रासायनिक डीएपी किन्छन्। फस्फोरससँगै यसमा नाइट्रोजन, पोटासियम, क्याल्सियम, आइरन, जिंक र प्रशस्त जैविक कार्बन हुन्छ, त्यसैले गोठे मलजस्तै माटोको उर्वराशक्ति बढाउँछ र हरेक सिजन चाहिने मलको मात्रा क्रमशः घटाउँछ। आनेदार र धुलो दुवै रूपमा उपलब्ध।',
    },
    benefits: [
      { en: 'Strong root growth from early stages', ne: 'सुरुदेखि नै बलियो जरा' },
      { en: 'More flowering and better fruit set', ne: 'धेरै फूल र राम्रो फल लाग्ने' },
      { en: 'Builds microbial life and soil stability', ne: 'सूक्ष्म जीवाणु र माटोको स्थिरता बढाउँछ' },
      { en: 'Less fertilizer needed season after season', ne: 'सिजनपिच्छे कम मल चाहिने' },
    ],
    crops: [
      { en: 'Vegetables and fruits', ne: 'तरकारी र फलफूल' },
      { en: 'Banana, tea, coffee, tobacco', ne: 'केरा, चिया, कफी, सुर्ती' },
      { en: 'Rice, wheat, maize', ne: 'धान, गहुँ, मकै' },
      { en: 'Pulses and oilseeds', ne: 'दलहन र तेलहन' },
      { en: 'Potato and sugarcane', ne: 'आलु र उखु' },
    ],
    application: {
      intro: { en: 'Mix into the soil while preparing the land, or use as top dressing as the crop grows. Recommended amounts:', ne: 'जमिन तयारीका बेला माटोमा मिलाउनुहोस्, वा बाली बढ्दै जाँदा टप ड्रेसिङका रूपमा प्रयोग गर्नुहोस्। सिफारिस मात्रा:' },
      rows: [
        { crop: rate('Vegetables, fruits, banana, tea, coffee, tobacco', 'तरकारी, फलफूल, केरा, चिया, कफी, सुर्ती'), kattha: '30–50 kg', ropani: '40–75 kg' },
        { crop: rate('Cereals (rice, wheat, maize)', 'अन्नबाली'), kattha: '10–15 kg', ropani: '15–20 kg' },
        { crop: rate('Pulses and oilseeds', 'दलहन र तेलहन'), kattha: '10–15 kg', ropani: '15–20 kg' },
        { crop: rate('Potato, sugarcane', 'आलु, उखु'), kattha: '20–30 kg', ropani: '30–40 kg' },
      ],
    },
    packSizes: ['1 kg', '5 kg', '30 kg'],
    // reference price — owner to confirm. NPR per pack, from retail listings of comparable
    // phosphate-rich organic fertilizer in Nepal (PROM rock phosphate, Rs 100 per kg on dealayo.com).
    // null = "Price on request" (no credible reference for a 30 kg bag).
    priceIsReference: true,
    packPrices: { '1 kg': 100, '5 kg': 500, '30 kg': null },
  },
  {
    id: 'carbon',
    image: 'pack-carbon',
    imageFit: 'contain', // packshot: show the whole bag
    name: { en: 'Organic Carbon Fertilizer', ne: 'अर्गानिक कार्बन मल' },
    brandName: { en: 'Manakamana Agri Mal Carbon', ne: 'मनकामना एग्रीमल कार्बन' },
    short: { en: 'Raises soil organic carbon, structure, water holding and microbial life.', ne: 'माटोको जैविक कार्बन, बनोट, पानी थाम्ने क्षमता र सूक्ष्म जीवाणु बढाउँछ।' },
    description: {
      en: 'An organic compost made to bring tired, over-fertilized soil back to life. It supplies at least 2% nitrogen, phosphorus and potassium together with calcium, magnesium, sulphur, iron and zinc, but its main job is organic carbon: the part of soil that holds water, keeps it loose and feeds the microbes that make nutrients available to plants.',
      ne: 'रासायनिक मलले थाकेको माटोलाई फेरि जीवन्त बनाउन तयार गरिएको जैविक कम्पोस्ट। यसमा कम्तीमा २% नाइट्रोजन, फस्फोरस र पोटास साथै क्याल्सियम, म्याग्नेसियम, सल्फर, आइरन र जिंक हुन्छ, तर यसको मुख्य काम जैविक कार्बन हो: माटोको त्यो भाग जसले पानी थाम्छ, माटोलाई खुकुलो राख्छ र बिरुवालाई पोषक तत्व उपलब्ध गराउने जीवाणुलाई खुराक दिन्छ।',
    },
    benefits: [
      { en: 'Raises soil organic carbon', ne: 'माटोको जैविक कार्बन बढाउँछ' },
      { en: 'Looser, better-structured soil', ne: 'खुकुलो र राम्रो बनोटको माटो' },
      { en: 'Holds more water between irrigations', ne: 'सिँचाइबीच धेरै पानी थाम्छ' },
      { en: 'Brings back beneficial soil microbes', ne: 'लाभदायक सूक्ष्म जीवाणु फर्काउँछ' },
    ],
    crops: [
      { en: 'Vegetables and fruits', ne: 'तरकारी र फलफूल' },
      { en: 'Banana, tea, coffee, tobacco', ne: 'केरा, चिया, कफी, सुर्ती' },
      { en: 'Rice, wheat, maize', ne: 'धान, गहुँ, मकै' },
      { en: 'Pulses and oilseeds', ne: 'दलहन र तेलहन' },
      { en: 'Potato and sugarcane', ne: 'आलु र उखु' },
    ],
    application: {
      intro: { en: 'Spread and mix into the soil before sowing or transplanting. Recommended amounts:', ne: 'बीउ छर्नु वा रोप्नुअघि माटोमा छरेर मिलाउनुहोस्। सिफारिस मात्रा:' },
      rows: [
        { crop: rate('Vegetables, fruits, banana, tea, coffee, tobacco', 'तरकारी, फलफूल, केरा, चिया, कफी, सुर्ती'), kattha: '100–150 kg', ropani: '120–170 kg' },
        { crop: rate('Cereals (rice, wheat, maize)', 'अन्नबाली'), kattha: '50–100 kg', ropani: '70–120 kg' },
        { crop: rate('Pulses and oilseeds', 'दलहन र तेलहन'), kattha: '50–100 kg', ropani: '70–120 kg' },
        { crop: rate('Potato, sugarcane', 'आलु, उखु'), kattha: '100–150 kg', ropani: '120–170 kg' },
      ],
    },
    packSizes: ['1 kg'], // TODO: confirm larger pack sizes
    // reference price — owner to confirm. NPR per pack, from retail compost listings in Nepal
    // (2 kg vermicompost listed at Rs 170 on daraz.com.np, about Rs 85 per kg).
    priceIsReference: true,
    packPrices: { '1 kg': 85 },
  },
  {
    id: 'bonemeal',
    image: 'bone-meal-powder', // photo of the powder (the generated pack mock-up stays in source-assets/packs)
    name: { en: 'Bone Meal', ne: 'बोन मिल (हड्डीको धुलो)' },
    brandName: { en: 'Manakamana Bone Meal', ne: 'मनकामना बोन मिल' },
    short: { en: 'Natural phosphorus and calcium, slow-release, great for vegetables, fruits and flowers.', ne: 'प्राकृतिक फस्फोरस र क्याल्सियम, बिस्तारै घुल्ने, तरकारी, फलफूल र फूलका लागि उत्तम।' },
    description: {
      en: 'Clean animal bone, processed and ground into a natural source of phosphorus and calcium. It breaks down slowly in the soil, so one application keeps feeding roots for months instead of washing away after the first heavy rain.',
      ne: 'सफा जनावरको हड्डीलाई प्रशोधन गरी पिसेर बनाइएको फस्फोरस र क्याल्सियमको प्राकृतिक स्रोत। यो माटोमा बिस्तारै घुल्छ, त्यसैले एकपटकको प्रयोगले पहिलो ठूलो पानीमै बगेर जानुको सट्टा महिनौँसम्म जरालाई पोषण दिन्छ।',
    },
    benefits: [
      { en: 'Slow, steady release of phosphorus', ne: 'फस्फोरस बिस्तारै र निरन्तर दिन्छ' },
      { en: 'Calcium for firm fruit and strong stems', ne: 'कडा फल र बलियो डाँठका लागि क्याल्सियम' },
      { en: 'Better flowering and root growth', ne: 'राम्रो फूल र जराको वृद्धि' },
      { en: 'Natural, with no chemical additives', ne: 'प्राकृतिक, कुनै रासायनिक मिसावट छैन' },
    ],
    crops: [
      { en: 'Vegetables', ne: 'तरकारी' },
      { en: 'Fruit trees', ne: 'फलफूलका बोट' },
      { en: 'Flowers and nurseries', ne: 'फूल र नर्सरी' },
      { en: 'Kitchen gardens', ne: 'करेसाबारी' },
    ],
    application: {
      intro: { en: 'Mix into the soil at planting, or work it into the root zone of established plants. Ask us for the right amount for your crop and soil.', ne: 'रोप्दा माटोमा मिलाउनुहोस्, वा ठूला बिरुवाको जरा वरिपरि माटोमा मिसाउनुहोस्। तपाईंको बाली र माटोका लागि सही मात्रा हामीसँग सोध्नुहोस्।' },
      rows: [], // TODO: add application rates
    },
    packSizes: 'TODO',
    // Pack sizes unknown → the cart offers one "Standard pack" priced on request.
    priceIsReference: true,
    packPrices: {},
  },
];
const productsSection = {
  eyebrow: { en: 'Our products', ne: 'हाम्रा उत्पादन' },
  heading: { en: 'Three fertilizers. One healthier field.', ne: 'तीन मल, एउटा स्वस्थ खेत।' },
  lead: {
    en: 'Turn the ring with your mouse wheel, a swipe or the arrow keys. Each card is one product type.',
    ne: 'माउस ह्विल, स्वाइप वा एरो कीले रिङ घुमाउनुहोस्। हरेक कार्ड एउटा उत्पादन हो।',
  },
  listLabel: { en: 'Product types', ne: 'उत्पादनका प्रकार' },
  bulk: {
    id: 'bulk',
    image: 'paddy-wide',
    name: { en: 'Bulk & institutional orders', ne: 'थोक र संस्थागत अर्डर' },
    short: { en: 'For dealers, distributors, cooperatives and large farms, sent out across Nepal.', ne: 'डिलर, वितरक, सहकारी र ठूला फार्मका लागि, नेपालभर पठाइन्छ।' },
    cta: { en: 'Ask for a bulk quote', ne: 'थोक मूल्य सोध्नुहोस्' },
  },
  viewDetails: { en: 'View details', ne: 'विस्तृत हेर्नुहोस्' },
  addToCart: { en: 'Add to cart', ne: 'कार्टमा राख्नुहोस्' },
  packLabel: { en: 'Pack size', ne: 'प्याकेट साइज' },
  qtyLabel: { en: 'Quantity', ne: 'परिमाण' },
  standardPack: { en: 'Standard pack', ne: 'सामान्य प्याकेट' },
  priceOnRequest: { en: 'Price on request', ne: 'मूल्य सोध्नुहोस्' },
  referencePrice: { en: 'Indicative price, confirmed on order', ne: 'अनुमानित मूल्य, अर्डरमा पक्का गरिन्छ' },
  inquire: { en: 'Inquire Now', ne: 'अहिले सोध्नुहोस्' },
  close: { en: 'Close', ne: 'बन्द गर्नुहोस्' },
  labels: {
    benefits: { en: 'Benefits', ne: 'फाइदाहरू' },
    crops: { en: 'Suitable crops', ne: 'उपयुक्त बाली' },
    application: { en: 'How to apply', ne: 'प्रयोग गर्ने विधि' },
    crop: { en: 'Crop', ne: 'बाली' },
    perKattha: { en: 'Per kattha', ne: 'प्रति कट्ठा' },
    perRopani: { en: 'Per ropani', ne: 'प्रति रोपनी' },
    packSizes: { en: 'Pack sizes', ne: 'प्याकेटको साइज' },
    askPackSizes: { en: 'Ask us for pack sizes', ne: 'प्याकेट साइजका लागि सोध्नुहोस्' },
    care: { en: 'Good to know', ne: 'ध्यान दिनुपर्ने कुरा' },
  },
  care: {
    en: 'Our fertilizer has under 12% moisture, so water well after the first application. Store bags where they stay dry: damp fertilizer smells when used.',
    ne: 'हाम्रो मलमा १२% भन्दा कम आर्द्रता हुन्छ, त्यसैले पहिलो पटक प्रयोग गर्दा राम्रोसँग सिँचाइ गर्नुहोस्। बोरा ओभानो ठाउँमा राख्नुहोस्: भिजेको मल प्रयोग गर्दा गन्हाउँछ।',
  },
};

// ---------------------------------------------------------------------------
// About
// ---------------------------------------------------------------------------
const about = {
  eyebrow: { en: 'About us', ne: 'हाम्रो बारेमा' },
  heading: { en: 'A Chitwan company feeding Nepal’s soil.', ne: 'नेपालको माटोलाई पोषण दिने चितवनको कम्पनी।' },
  story: {
    en: 'Manakamana Agritech started from a simple worry: chemical fertilizer and pesticide were killing the life in our soil and finding their way into our rivers, our groundwater and our food. We began collecting the manure and organic waste that was rotting unused around homes, cowsheds, forests and riverbanks, and processing it into fertilizer. After six to seven years of use by commercial farmers and successful crop trials with NARC, we brought Manakamana Agri Mal to market with one idea: a small profit, and a lot of service.',
    ne: 'मनकामना एग्रीटेकको सुरुवात एउटा साधारण चिन्ताबाट भयो: रासायनिक मल र विषादीले हाम्रो माटोको जीवन मारिरहेका थिए र खोला, भूमिगत पानी र खानासम्म पुगिरहेका थिए। हामीले घर, गोठ, वन र खोला किनारमा सडेर खेर गइरहेको मल र जैविक फोहोर सङ्कलन गरी मल बनाउन थाल्यौँ। व्यावसायिक किसानहरूको ६–७ वर्षको प्रयोग र नार्कसँगको सफल बाली परीक्षणपछि हामीले "थोरै मुनाफा, धेरै सेवा" को भावनाले मनकामना एग्री मल बजारमा ल्यायौँ।',
  },
  siteHeading: { en: 'Our site in Dibyanagar', ne: 'दिव्यनगरमा हाम्रो उत्पादन स्थल' },
  siteText: {
    en: 'Our production site sits among the fields and ponds of Dibyanagar, Bharatpur, in the heart of Chitwan’s farming belt. Raw material comes in from nearby farms, and finished fertilizer goes out to farmers, dealers and distributors across Nepal.',
    ne: 'हाम्रो उत्पादन स्थल चितवनको कृषि क्षेत्रको मुटु, दिव्यनगर, भरतपुरका खेत र पोखरीहरूको बीचमा छ। कच्चा पदार्थ नजिकैका खेतबाट आउँछ, र तयार मल नेपालभरका किसान, डिलर र वितरकसम्म पुग्छ।',
  },
  mission: {
    title: { en: 'Mission', ne: 'लक्ष्य' },
    text: { en: 'Make organic fertilizer that farmers can afford, trust and see working in their own fields.', ne: 'किसानले किन्न सक्ने, विश्वास गर्न सक्ने र आफ्नै खेतमा काम गरेको देख्न सक्ने जैविक मल बनाउने।' },
  },
  vision: {
    title: { en: 'Vision', ne: 'दृष्टि' },
    text: { en: 'A self-reliant Nepal with living soil, clean water and healthy food grown without imported chemicals.', ne: 'जीवित माटो, सफा पानी र आयातित रसायनबिना उब्जिएको स्वस्थ खाना भएको आत्मनिर्भर नेपाल।' },
  },
};

// ---------------------------------------------------------------------------
// Why organic (comparison + before/after soil)
// ---------------------------------------------------------------------------
const whyOrganic = {
  eyebrow: { en: 'Why organic', ne: 'किन जैविक' },
  heading: { en: 'Organic vs chemical fertilizer, side by side.', ne: 'जैविक र रासायनिक मल, सँगसँगै तुलना।' },
  columns: { aspect: { en: 'What matters', ne: 'मुख्य कुरा' }, organic: { en: 'Organic (Manakamana)', ne: 'जैविक (मनकामना)' }, chemical: { en: 'Chemical', ne: 'रासायनिक' } },
  rows: [
    { aspect: { en: 'Soil organic matter', ne: 'माटोको जैविक पदार्थ' }, organic: { en: 'Builds it up every season', ne: 'हरेक सिजन बढाउँछ' }, chemical: { en: 'Runs it down over time', ne: 'समयसँगै घटाउँछ' } },
    { aspect: { en: 'Soil microbes', ne: 'सूक्ष्म जीवाणु' }, organic: { en: 'Feeds and multiplies them', ne: 'खुराक दिन्छ र बढाउँछ' }, chemical: { en: 'Harms them with heavy use', ne: 'धेरै प्रयोगले नष्ट गर्छ' } },
    { aspect: { en: 'Nutrient release', ne: 'पोषक तत्व दिने तरिका' }, organic: { en: 'Slow and steady, less is lost', ne: 'बिस्तारै र निरन्तर, कम खेर जान्छ' }, chemical: { en: 'Fast, much washes away or evaporates', ne: 'छिटो, धेरै बगेर वा उडेर जान्छ' } },
    { aspect: { en: 'Water holding', ne: 'पानी थाम्ने क्षमता' }, organic: { en: 'Improves it', ne: 'सुधार गर्छ' }, chemical: { en: 'No improvement', ne: 'सुधार गर्दैन' } },
    { aspect: { en: 'Rivers, ponds and wells', ne: 'खोला, पोखरी र इनार' }, organic: { en: 'No toxic run-off', ne: 'विषालु बहाव हुँदैन' }, chemical: { en: 'Run-off pollutes them', ne: 'बहावले प्रदूषित गर्छ' } },
    { aspect: { en: 'Supply', ne: 'आपूर्ति' }, organic: { en: 'Made in Chitwan', ne: 'चितवनमै उत्पादन' }, chemical: { en: 'Imported, often short at planting time', ne: 'आयातित, रोप्ने बेला प्रायः अभाव' } },
  ],
  beforeAfter: {
    heading: { en: 'Drag to see barren land turn into a growing field.', ne: 'बाँझो जमिन हरियो खेतमा बदलिएको हेर्न तान्नुहोस्।' },
    before: { en: 'Barren: dry, cracked, lifeless land', ne: 'बाँझो: सुक्खा, चिरा परेको, निर्जीव जमिन' },
    after: { en: 'Fertile: a green field of growing crops', ne: 'उर्वर: बाली लहलहाउँदै गरेको हरियो खेत' },
    sliderLabel: { en: 'Compare barren and fertile land', ne: 'बाँझो र उर्वर जमिन तुलना गर्नुहोस्' },
  },
};

// ---------------------------------------------------------------------------
// Gallery (image names refer to files processed by `npm run images`)
// ---------------------------------------------------------------------------
const gallery = {
  eyebrow: { en: 'Gallery', ne: 'ग्यालरी' },
  heading: { en: 'From our site to the field.', ne: 'हाम्रो उत्पादन स्थलदेखि खेतसम्म।' },
  open: { en: 'Open image', ne: 'तस्बिर खोल्नुहोस्' },
  close: { en: 'Close', ne: 'बन्द गर्नुहोस्' },
  prev: { en: 'Previous image', ne: 'अघिल्लो तस्बिर' },
  next: { en: 'Next image', ne: 'अर्को तस्बिर' },
  // Crops the fertilizers feed, drifting past above the photos (decorative band).
  crops: [
    { en: 'Paddy', ne: 'धान' },
    { en: 'Maize', ne: 'मकै' },
    { en: 'Wheat', ne: 'गहुँ' },
    { en: 'Mustard', ne: 'तोरी' },
    { en: 'Potato', ne: 'आलु' },
    { en: 'Vegetables', ne: 'तरकारी' },
    { en: 'Lentils', ne: 'मसुरो' },
    { en: 'Banana', ne: 'केरा' },
    { en: 'Sugarcane', ne: 'उखु' },
    { en: 'Tea', ne: 'चिया' },
  ],
  // Mostly photos not used elsewhere on the page (bone meal also shows on its product card).
  items: ['paddy-terraces', 'bone-meal-powder', 'farmer-field', 'vegetable-farm', 'earthworm'],
};

// ---------------------------------------------------------------------------
// Testimonials — hidden until real quotes (with the farmer's permission) exist.
// To show: add items like { quote: {en, ne}, name: 'Full Name', place: {en, ne}, crop: {en, ne} }
// and set show: true.
// ---------------------------------------------------------------------------
const testimonials = {
  show: false,
  eyebrow: { en: 'From farmers', ne: 'किसानका कुरा' },
  heading: { en: 'What farmers say after a season.', ne: 'एक सिजनपछि किसानहरू के भन्छन्।' },
  items: [],
};

// ---------------------------------------------------------------------------
// Final call to action
// ---------------------------------------------------------------------------
const finalCta = {
  heading: { en: 'Grow healthier crops, naturally.', ne: 'स्वस्थ बाली उब्जाऔँ, प्राकृतिक रूपमा।' },
  text: { en: 'Farmers, dealers, distributors and bulk buyers: tell us what you need and we will reply the same day.', ne: 'किसान, डिलर, वितरक वा थोक खरिदकर्ता: तपाईंलाई के चाहिन्छ भन्नुहोस्, हामी सोही दिन जवाफ दिन्छौँ।' },
  quote: { en: 'Request a Quote', ne: 'मूल्य सोध्नुहोस्' },
  team: { en: 'Talk to Our Team', ne: 'हाम्रो टोलीसँग कुरा गर्नुहोस्' },
};

// ---------------------------------------------------------------------------
// Contact section & inquiry form
// ---------------------------------------------------------------------------
const contactSection = {
  eyebrow: { en: 'Contact', ne: 'सम्पर्क' },
  heading: { en: 'Visit, call or send an inquiry.', ne: 'भेट्नुहोस्, फोन गर्नुहोस् वा सोधपुछ पठाउनुहोस्।' },
  labels: {
    address: { en: 'Address', ne: 'ठेगाना' },
    phone: { en: 'Phone', ne: 'फोन' },
    whatsapp: { en: 'WhatsApp', ne: 'ह्वाट्सएप' },
    email: { en: 'Email', ne: 'इमेल' },
    map: { en: 'Map of Dibyanagar, Chitwan', ne: 'दिव्यनगर, चितवनको नक्सा' },
    openMap: { en: 'Open in Google Maps', ne: 'गुगल नक्सामा खोल्नुहोस्' },
  },
  form: {
    heading: { en: 'Send an inquiry', ne: 'सोधपुछ पठाउनुहोस्' },
    name: { en: 'Name', ne: 'नाम' },
    phone: { en: 'Phone', ne: 'फोन' },
    location: { en: 'Location / District', ne: 'ठाउँ / जिल्ला' },
    product: { en: 'Product of interest', ne: 'चाहिएको उत्पादन' },
    productAny: { en: 'Not sure yet', ne: 'अझै निश्चित छैन' },
    quantity: { en: 'Quantity', ne: 'परिमाण' },
    quantityHint: { en: 'For example 50 kg, 2 tonnes', ne: 'जस्तै ५० केजी, २ टन' },
    message: { en: 'Message', ne: 'सन्देश' },
    submit: { en: 'Send Inquiry', ne: 'सोधपुछ पठाउनुहोस्' },
    sending: { en: 'Sending…', ne: 'पठाउँदै…' },
    sent: { en: 'Thank you! Our team will contact you shortly.', ne: 'धन्यवाद! हाम्रो टोलीले चाँडै सम्पर्क गर्नेछ।' },
    failed: { en: 'We could not send that. Please try WhatsApp or call us.', ne: 'पठाउन सकिएन। कृपया ह्वाट्सएप वा फोन गर्नुहोस्।' },
    mailFallback: { en: 'Your email app will open with the inquiry ready to send.', ne: 'तपाईंको इमेल एप सोधपुछसहित खुल्नेछ।' },
    errors: {
      required: { en: 'Please fill this in.', ne: 'कृपया यो भर्नुहोस्।' },
      phone: { en: 'Please enter a valid phone number, e.g. 98XXXXXXXX.', ne: 'कृपया सही फोन नम्बर लेख्नुहोस्, जस्तै ९८XXXXXXXX।' },
    },
  },
};

// ---------------------------------------------------------------------------
// Footer
// ---------------------------------------------------------------------------
const footer = {
  tagline: { en: 'Organic fertilizers made in Chitwan, Nepal.', ne: 'चितवन, नेपालमा बनेका जैविक मल।' },
  quickLinks: { en: 'Quick links', ne: 'छिटो लिंक' },
  productsTitle: { en: 'Products', ne: 'उत्पादनहरू' },
  contactTitle: { en: 'Contact', ne: 'सम्पर्क' },
  follow: { en: 'Follow us on Facebook', ne: 'फेसबुकमा फलो गर्नुहोस्' },
  copyright: { en: '© 2026 Manakamana Agritech Pvt. Ltd.', ne: '© २०२६ मनकामना एग्रीटेक प्रा. लि.' },
  photoCredits: { en: 'Photo credits (Wikimedia Commons)', ne: 'तस्बिर श्रेय (Wikimedia Commons)' },
  backToTop: { en: 'Back to top', ne: 'माथि जानुहोस्' },
};

// ---------------------------------------------------------------------------
// Krishi Sathi chatbot
// ---------------------------------------------------------------------------
const chat = {
  name: { en: 'Krishi Sathi', ne: 'कृषि साथी' },
  subtitle: { en: 'Manakamana Agritech · usually replies the same day', ne: 'मनकामना एग्रीटेक · प्रायः सोही दिन जवाफ' },
  open: { en: 'Open Krishi Sathi chat', ne: 'कृषि साथी च्याट खोल्नुहोस्' },
  minimize: { en: 'Minimize chat', ne: 'च्याट सानो पार्नुहोस्' },
  close: { en: 'Close chat', ne: 'च्याट बन्द गर्नुहोस्' },
  inputLabel: { en: 'Type your answer', ne: 'आफ्नो जवाफ लेख्नुहोस्' },
  send: { en: 'Send', ne: 'पठाउनुहोस्' },
  typing: { en: 'Krishi Sathi is typing', ne: 'कृषि साथी लेख्दै छ' },
  restart: { en: 'Start a new inquiry', ne: 'नयाँ सोधपुछ सुरु गर्नुहोस्' },
  greeting: {
    en: 'Namaste! 🙏 Welcome to Manakamana Agritech. Thank you for your interest in our organic fertilizers. How can we help you today?',
    ne: 'नमस्ते! 🙏 मनकामना एग्रीटेकमा स्वागत छ। हाम्रो जैविक मलमा रुचि राख्नुभएकोमा धन्यवाद। आज हामी तपाईंलाई कसरी सहयोग गर्न सक्छौँ?',
  },
  quickReplies: [
    { value: 'phosphate', label: { en: 'Organic Phosphate', ne: 'अर्गानिक फस्फेट' } },
    { value: 'carbon', label: { en: 'Organic Carbon', ne: 'अर्गानिक कार्बन' } },
    { value: 'bonemeal', label: { en: 'Bone Meal', ne: 'बोन मिल' } },
    { value: 'bulk', label: { en: 'Price / Bulk Order', ne: 'मूल्य / थोक अर्डर' } },
    { value: 'dealer', label: { en: 'Become a Dealer', ne: 'डिलर बन्नुहोस्' } },
    { value: 'person', label: { en: 'Talk to a Person', ne: 'मान्छेसँग कुरा गर्नुहोस्' } },
  ],
  productChoices: [
    { value: 'phosphate', label: { en: 'Organic Phosphate', ne: 'अर्गानिक फस्फेट' } },
    { value: 'carbon', label: { en: 'Organic Carbon', ne: 'अर्गानिक कार्बन' } },
    { value: 'bonemeal', label: { en: 'Bone Meal', ne: 'बोन मिल' } },
    { value: 'all', label: { en: 'All three', ne: 'तीनवटै' } },
  ],
  buyerTypes: [
    { value: 'farm', label: { en: 'For my farm', ne: 'आफ्नै खेतका लागि' } },
    { value: 'bulk', label: { en: 'Bulk / institutional order', ne: 'थोक / संस्थागत अर्डर' } },
    { value: 'dealer', label: { en: 'Dealer or distributor', ne: 'डिलर वा वितरक' } },
  ],
  quantityChoices: {
    farm: [
      { value: '5–25 kg', label: { en: '5–25 kg', ne: '५–२५ केजी' } },
      { value: '25–100 kg', label: { en: '25–100 kg', ne: '२५–१०० केजी' } },
      { value: '100–500 kg', label: { en: '100–500 kg', ne: '१००–५०० केजी' } },
    ],
    bulk: [
      { value: '500 kg–1 tonne', label: { en: '500 kg–1 tonne', ne: '५०० केजी–१ टन' } },
      { value: '1–5 tonnes', label: { en: '1–5 tonnes', ne: '१–५ टन' } },
      { value: '5+ tonnes', label: { en: '5+ tonnes', ne: '५ टनभन्दा बढी' } },
    ],
    dealer: [
      { value: 'Monthly stock, under 1 tonne', label: { en: 'Under 1 tonne a month', ne: 'महिनामा १ टनभन्दा कम' } },
      { value: 'Monthly stock, 1–5 tonnes', label: { en: '1–5 tonnes a month', ne: 'महिनामा १–५ टन' } },
      { value: 'Monthly stock, 5+ tonnes', label: { en: '5+ tonnes a month', ne: 'महिनामा ५ टनभन्दा बढी' } },
    ],
  },
  ask: {
    buyerType: { en: 'Great choice. Who is it for?', ne: 'राम्रो छनोट। यो कसका लागि हो?' },
    product: { en: 'Which product are you interested in?', ne: 'तपाईंलाई कुन उत्पादन चाहिएको हो?' },
    quantity: { en: 'About how much do you need? Pick one or type it.', ne: 'लगभग कति चाहिन्छ? छान्नुहोस् वा लेख्नुहोस्।' },
    name: { en: 'Thanks! What is your name?', ne: 'धन्यवाद! तपाईंको नाम के हो?' },
    phone: { en: 'And your phone number, so our team can call you?', ne: 'हाम्रो टोलीले सम्पर्क गर्न तपाईंको फोन नम्बर?' },
    phoneInvalid: { en: 'That number does not look right. Please type a Nepal number like 98XXXXXXXX.', ne: 'नम्बर मिलेन। कृपया ९८XXXXXXXX जस्तो नेपाली नम्बर लेख्नुहोस्।' },
    location: { en: 'Which district or town are you in?', ne: 'तपाईं कुन जिल्ला वा ठाउँमा हुनुहुन्छ?' },
    textInvalid: { en: 'Please type a short answer.', ne: 'कृपया छोटो जवाफ लेख्नुहोस्।' },
  },
  confirm: { en: 'Thank you, {name}! Our team will contact you shortly.', ne: 'धन्यवाद, {name}! हाम्रो टोलीले चाँडै तपाईंलाई सम्पर्क गर्नेछ।' },
  handoffNeeded: {
    en: 'Your details have not reached our team yet. Please tap WhatsApp to send them, or call us.',
    ne: 'तपाईंको विवरण अझै हाम्रो टोलीमा पुगेको छैन। पठाउन WhatsApp थिच्नुहोस्, वा फोन गर्नुहोस्।',
  },
  handoffIntro: { en: 'Want a faster reply? Continue the conversation here:', ne: 'छिटो जवाफ चाहनुहुन्छ? यहाँ कुराकानी जारी राख्नुहोस्:' },
  person: { en: 'Of course. You can reach our team directly:', ne: 'अवश्य। हाम्रो टोलीलाई सिधै सम्पर्क गर्नुहोस्:' },
  callUs: { en: 'Call {phone}', ne: '{phone} मा फोन गर्नुहोस्' },
  whatsapp: { en: 'Continue on WhatsApp', ne: 'ह्वाट्सएपमा जारी राख्नुहोस्' },
  messenger: { en: 'Message us on Facebook', ne: 'फेसबुकमा म्यासेज गर्नुहोस्' },
  // Summary sent to WhatsApp and email. {fields} are filled automatically.
  summary: {
    title: { en: 'New inquiry from the website (Krishi Sathi)', ne: 'वेबसाइटबाट नयाँ सोधपुछ (कृषि साथी)' },
    name: { en: 'Name', ne: 'नाम' },
    buyerType: { en: 'Buyer type', ne: 'खरिदकर्ता' },
    product: { en: 'Product', ne: 'उत्पादन' },
    quantity: { en: 'Quantity', ne: 'परिमाण' },
    location: { en: 'Location', ne: 'ठाउँ' },
    phone: { en: 'Phone', ne: 'फोन' },
  },
};

// ---------------------------------------------------------------------------
// Cart & checkout. There is no online payment: the order is sent to our team
// on WhatsApp (or by phone / email) and we confirm the price and delivery.
// ---------------------------------------------------------------------------
const cart = {
  title: { en: 'Your cart', ne: 'तपाईंको कार्ट' },
  open: { en: 'Open cart', ne: 'कार्ट खोल्नुहोस्' },
  headerLabel: { en: 'Cart, {n} items', ne: 'कार्ट, {n} वस्तु' },
  close: { en: 'Close cart', ne: 'कार्ट बन्द गर्नुहोस्' },
  empty: { en: 'Your cart is empty.', ne: 'तपाईंको कार्ट खाली छ।' },
  browse: { en: 'Browse products', ne: 'उत्पादन हेर्नुहोस्' },
  oneItem: { en: '1 item', ne: '१ वस्तु' },
  items: { en: '{n} items', ne: '{n} वस्तु' },
  each: { en: 'each', ne: 'प्रति' },
  increase: { en: 'One more {name}', ne: '{name} एउटा थप्नुहोस्' },
  decrease: { en: 'One less {name}', ne: '{name} एउटा घटाउनुहोस्' },
  remove: { en: 'Remove {name}', ne: '{name} हटाउनुहोस्' },
  quantity: { en: 'Quantity', ne: 'परिमाण' },
  estimatedTotal: { en: 'Estimated total', ne: 'अनुमानित जम्मा' },
  confirmNote: { en: "Estimated total — we'll confirm price and delivery.", ne: 'अनुमानित जम्मा — मूल्य र ढुवानी हामी पक्का गर्छौँ।' },
  unpricedNote: { en: '+ items priced on confirmation', ne: '+ केही वस्तुको मूल्य सोधेर पक्का गरिन्छ' },
  checkout: { en: 'Checkout', ne: 'अर्डर गर्नुहोस्' },
  view: { en: 'View cart', ne: 'कार्ट हेर्नुहोस्' },
  added: { en: '+ {name} added', ne: '+ {name} थपियो' },
  barLabel: { en: 'Cart summary', ne: 'कार्टको सारांश' },
  minimise: { en: 'Minimise cart summary', ne: 'कार्ट सारांश सानो पार्नुहोस्' },
  expand: { en: 'Show cart summary: {items}, {total}', ne: 'कार्ट सारांश देखाउनुहोस्: {items}, {total}' },
  currency: { en: 'Rs.', ne: 'रु.' },
};

const checkout = {
  title: { en: 'Send your order', ne: 'अर्डर पठाउनुहोस्' },
  intro: {
    en: 'No online payment. Your order goes to our team on WhatsApp and we call you to confirm the price and delivery.',
    ne: 'अनलाइन भुक्तानी छैन। तपाईंको अर्डर ह्वाट्सएपमार्फत हाम्रो टोलीमा पुग्छ र मूल्य तथा ढुवानी पक्का गर्न हामी फोन गर्छौँ।',
  },
  back: { en: 'Back to cart', ne: 'कार्टमा फर्कनुहोस्' },
  close: { en: 'Close checkout', ne: 'अर्डर फारम बन्द गर्नुहोस्' },
  summary: { en: 'Order summary', ne: 'अर्डरको सारांश' },
  name: { en: 'Your name', ne: 'तपाईंको नाम' },
  phone: { en: 'Mobile number', ne: 'मोबाइल नम्बर' },
  phoneHint: { en: 'For example 98XXXXXXXX', ne: 'जस्तै ९८XXXXXXXX' },
  address: { en: 'Delivery address', ne: 'ढुवानी ठेगाना' },
  addressHint: { en: 'Tole, ward, municipality', ne: 'टोल, वडा, नगरपालिका' },
  district: { en: 'District', ne: 'जिल्ला' },
  note: { en: 'Note (optional)', ne: 'टिप्पणी (ऐच्छिक)' },
  send: { en: 'Send order on WhatsApp', ne: 'ह्वाट्सएपमा अर्डर पठाउनुहोस्' },
  orCall: { en: 'Or call {phone}', ne: 'वा {phone} मा फोन गर्नुहोस्' },
  email: { en: 'Email the order', ne: 'इमेलमा अर्डर पठाउनुहोस्' },
  copy: { en: 'Copy order text', ne: 'अर्डरको पाठ कपी गर्नुहोस्' },
  copied: { en: 'Order text copied', ne: 'अर्डरको पाठ कपी भयो' },
  confirmQuestion: { en: 'Did your order message go through?', ne: 'तपाईंको अर्डर सन्देश पठाइयो?' },
  confirmYes: { en: 'Yes, I sent it. Clear my cart', ne: 'हो, पठाएँ। कार्ट खाली गर्नुहोस्' },
  confirmNo: { en: 'Not yet', ne: 'अझै छैन' },
  done: { en: 'Thank you! Our team will call you to confirm your order.', ne: 'धन्यवाद! अर्डर पक्का गर्न हाम्रो टोलीले फोन गर्नेछ।' },
  errors: {
    required: { en: 'Please fill this in.', ne: 'कृपया यो भर्नुहोस्।' },
    phone: { en: 'Please enter a Nepali mobile number, e.g. 98XXXXXXXX.', ne: 'कृपया नेपाली मोबाइल नम्बर लेख्नुहोस्, जस्तै ९८XXXXXXXX।' },
  },
  // The order message (sent in the page language, product names in both).
  message: {
    title: { en: 'New order from the website', ne: 'वेबसाइटबाट नयाँ अर्डर' },
    items: { en: 'Items', ne: 'सामान' },
    total: { en: 'Estimated total', ne: 'अनुमानित जम्मा' },
    confirm: { en: 'Please confirm the price and delivery.', ne: 'कृपया मूल्य र ढुवानी पक्का गरिदिनुहोस्।' },
    name: { en: 'Name', ne: 'नाम' },
    phone: { en: 'Phone', ne: 'फोन' },
    address: { en: 'Address', ne: 'ठेगाना' },
    district: { en: 'District', ne: 'जिल्ला' },
    note: { en: 'Note', ne: 'टिप्पणी' },
    subject: { en: 'New order from the website', ne: 'वेबसाइटबाट नयाँ अर्डर' },
  },
};

// ---------------------------------------------------------------------------
// Images: name → alt text. Files are produced by `npm run images` from
// source-assets/. "client" = our own photo; "stand-in" = licensed stock to
// replace with our own photo later (see IMAGES-TO-REPLACE.md).
// ---------------------------------------------------------------------------
const images = {
  'pack-phosphate': { source: 'client', alt: { en: 'Manakamana Agri Mal organic phosphate 1 kg pack', ne: 'मनकामना एग्री मल अर्गानिक फस्फेट १ केजी प्याकेट' } },
  'pack-carbon': { source: 'client', alt: { en: 'Manakamana Agri Mal organic carbon 1 kg pack', ne: 'मनकामना एग्री मल अर्गानिक कार्बन १ केजी प्याकेट' } },
  'pack-bonemeal': { source: 'client', alt: { en: 'Manakamana Agri Mal organic bone meal 1 kg pack', ne: 'मनकामना एग्री मल अर्गानिक बोन मिल १ केजी प्याकेट' } },
  'bone-meal': { source: 'client', alt: { en: 'Crushed bone raw material for bone meal', ne: 'बोन मिलका लागि कुटिएको हड्डीको कच्चा पदार्थ' } },
  'bone-meal-powder': { source: 'stand-in', alt: { en: 'Fine golden-brown bone meal powder in a glass dish', ne: 'काँचको भाँडामा मसिनो सुनौलो-खैरो बोन मिलको धूलो' } },
  'bone-meal-2': { source: 'client', alt: { en: 'Close-up of processed bone pieces', ne: 'प्रशोधित हड्डीका टुक्राहरू नजिकबाट' } },
  'site-aerial': { source: 'client', alt: { en: 'Aerial view of the Manakamana Agritech site among fields and ponds in Dibyanagar', ne: 'दिव्यनगरका खेत र पोखरीबीच मनकामना एग्रीटेक उत्पादन स्थलको हवाई दृश्य' } },
  compost: { source: 'stand-in', alt: { en: 'Dark, rich organic compost', ne: 'कालो, पोषिलो जैविक कम्पोस्ट' } },
  'dry-terraces': { source: 'stand-in', alt: { en: 'Dry, worn-out terraced farmland', ne: 'सुक्खा, थाकेको गराखेत' } },
  'paddy-terraces': { source: 'stand-in', alt: { en: 'Green terraced rice fields in Nepal', ne: 'नेपालका हरिया गराका धानखेत' } },
  earthworm: { source: 'stand-in', alt: { en: 'An earthworm in a hand full of soil, a sign of living soil', ne: 'माटोसहित हातमा गड्यौँला, जीवित माटोको संकेत' } },
  'hands-soil': { source: 'stand-in', alt: { en: 'Hands holding crumbly dark soil', ne: 'हातमा खुकुलो कालो माटो' } },
  paddy: { source: 'stand-in', alt: { en: 'Green rice paddy fields', ne: 'हरियो धानखेत' } },
  'vegetable-farm': { source: 'stand-in', alt: { en: 'Rows of vegetables growing on a farm', ne: 'खेतमा लहरै फलेका तरकारी' } },
  'farmer-field': { source: 'stand-in', alt: { en: 'Farmer working in a green field', ne: 'हरियो खेतमा काम गर्दै किसान' } },
  'hero-terai': { source: 'stand-in', alt: { en: 'Sunset over flooded paddy fields in the Terai, Nepal', ne: 'नेपालको तराईमा पानी भरिएको धानखेतमाथि सूर्यास्त' } },
  'barren-land': { source: 'stand-in', alt: { en: 'Dry, cracked, barren farmland', ne: 'सुक्खा, चिरा परेको बाँझो खेत' } },
  'fertile-field': { source: 'stand-in', alt: { en: 'A lush field of young green paddy', ne: 'हरियो धानले ढाकिएको उर्वर खेत' } },
  'paddy-wide': { source: 'stand-in', alt: { en: 'Wide green paddy fields on a large farm', ne: 'ठूलो फार्मको फराकिलो हरियो धानखेत' } },
  'soil-after': { source: 'stand-in', alt: { en: 'Dark, crumbly soil full of life', ne: 'जीवनले भरिएको कालो, खुकुलो माटो' } },
};

const site = {
  contact, seo, nav, hero, problem, solution, features, featuresSection, products, productsSection,
  about, whyOrganic, gallery, testimonials, finalCta, contactSection, footer, chat, cart, checkout, images,
};
export default site;
