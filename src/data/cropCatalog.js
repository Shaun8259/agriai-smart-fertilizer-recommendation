// CropWise AI — Agronomic Reference Dataset
// Sourced from Regional Agricultural Extension Guidelines

export const CROP_CATALOG = {
  rice: {
    id: "rice",
    name: "Rice (Oryza sativa)",
    icon: "🌾",
    category: "Cereal",
    phRange: { min: 5.5, ideal: 6.5, max: 7.5 },
    npkOptimal: { N: 120, P: 50, K: 50 }, // kg/ha
    climate: { minTemp: 20, maxTemp: 35, idealTemp: 28, minRainfall: 900, maxRainfall: 1600 },
    growthStages: [
      { id: "vegetative", name: "Vegetative / Tillering", nDemandRatio: 0.4 },
      { id: "reproductive", name: "Reproductive / Panicle", nDemandRatio: 0.4 },
      { id: "ripening", name: "Ripening / Maturation", nDemandRatio: 0.2 }
    ],
    commonStresses: [
      { name: "Nitrogen Deficiency", visualSimilarity: "Yellowing of lower leaves, stunted tillers" },
      { name: "Water Stress", visualSimilarity: "Leaf rolling, tip scorching" },
      { name: "Brown Spot / Early Blast", visualSimilarity: "Oval brown lesions on leaf blade" }
    ],
    fertilizerOptions: [
      { name: "Urea (46% N)", type: "Nitrogenous", dosageKgHa: 100, split: "Base + 2 Top Dressings" },
      { name: "DAP (18-46-0)", type: "Phosphatic", dosageKgHa: 110, split: "Basal application" },
      { name: "MOP (60% K2O)", type: "Potassic", dosageKgHa: 80, split: "Basal + Flowering" }
    ]
  },
  maize: {
    id: "maize",
    name: "Maize / Corn (Zea mays)",
    icon: "🌽",
    category: "Cereal",
    phRange: { min: 5.8, ideal: 6.5, max: 7.2 },
    npkOptimal: { N: 150, P: 60, K: 60 },
    climate: { minTemp: 18, maxTemp: 32, idealTemp: 25, minRainfall: 500, maxRainfall: 900 },
    growthStages: [
      { id: "seedling", name: "Seedling / V3-V6", nDemandRatio: 0.2 },
      { id: "tasseling", name: "Tasseling / Silking", nDemandRatio: 0.5 },
      { id: "grain_fill", name: "Grain Filling", nDemandRatio: 0.3 }
    ],
    commonStresses: [
      { name: "Nitrogen Deficiency", visualSimilarity: "V-shaped leaf chlorosis starting from tip" },
      { name: "Drought / Heat Stress", visualSimilarity: "Leaf curling, dull pale green color" },
      { name: "Fall Armyworm damage", visualSimilarity: "Whorl feeding holes with frass" }
    ],
    fertilizerOptions: [
      { name: "N-P-K 15-15-15", type: "Balanced Complex", dosageKgHa: 200, split: "Basal" },
      { name: "Urea (46% N)", type: "Nitrogenous", dosageKgHa: 150, split: "Top-dressing at V6" }
    ]
  },
  wheat: {
    id: "wheat",
    name: "Wheat (Triticum aestivum)",
    icon: "🌾",
    category: "Cereal",
    phRange: { min: 6.0, ideal: 6.8, max: 7.5 },
    npkOptimal: { N: 100, P: 45, K: 40 },
    climate: { minTemp: 12, maxTemp: 25, idealTemp: 20, minRainfall: 400, maxRainfall: 700 },
    growthStages: [
      { id: "crown_root", name: "Crown Root / Tillering", nDemandRatio: 0.4 },
      { id: "jointing", name: "Jointing / Booting", nDemandRatio: 0.4 },
      { id: "heading", name: "Heading / Grain filling", nDemandRatio: 0.2 }
    ],
    commonStresses: [
      { name: "Nitrogen Chlorosis", visualSimilarity: "General yellowing of older leaves" },
      { name: "Rust Infection (Stripe/Leaf)", visualSimilarity: "Yellowish-orange pustules in lines" },
      { name: "Terminal Heat Stress", visualSimilarity: "Forced maturity, tip drying" }
    ],
    fertilizerOptions: [
      { name: "DAP (18-46-0)", type: "Basal Phosphatic", dosageKgHa: 100, split: "Sowing time" },
      { name: "Urea", type: "Top Dressing", dosageKgHa: 120, split: "First & Second Irrigation" }
    ]
  },
  tomato: {
    id: "tomato",
    name: "Tomato (Solanum lycopersicum)",
    icon: "🍅",
    category: "Horticulture",
    phRange: { min: 6.0, ideal: 6.5, max: 7.0 },
    npkOptimal: { N: 120, P: 80, K: 100 },
    climate: { minTemp: 18, maxTemp: 30, idealTemp: 24, minRainfall: 400, maxRainfall: 600 },
    growthStages: [
      { id: "vegetative", name: "Early Vegetative", nDemandRatio: 0.3 },
      { id: "flowering", name: "Flowering & Fruit Set", nDemandRatio: 0.4 },
      { id: "harvest", name: "Fruit Development / Picking", nDemandRatio: 0.3 }
    ],
    commonStresses: [
      { name: "Potassium / Magnesium Deficiency", visualSimilarity: "Interveinal chlorosis & marginal leaf scorch" },
      { name: "Early Blight (Alternaria)", visualSimilarity: "Concentric target-spot leaf lesions" },
      { name: "Blossom End Rot (Calcium deficit / water imbalance)", visualSimilarity: "Dark sunken blossom-end spots" }
    ],
    fertilizerOptions: [
      { name: "19-19-19 Soluble NPK", type: "Foliar/Fertigation", dosageKgHa: 50, split: "Weekly fertigation" },
      { name: "Calcium Nitrate", type: "Secondary", dosageKgHa: 40, split: "Fruit setting" }
    ]
  }
};
