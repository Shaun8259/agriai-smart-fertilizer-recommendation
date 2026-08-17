// CropWise AI — Recommendation Engine (Section 8 Algorithm)
// Transparent rule-based expert system with explicit documented weights & acreage scaling

import { CROP_CATALOG } from '../data/cropCatalog.js';

/**
 * Calculates triangular pH fit membership score (0 to 1)
 */
function calculatePhFit(currentPh, phConfig) {
  if (currentPh == null) return 0.5; // Default neutral fit if unknown
  const ideal = phConfig.ideal;
  const tolerance = 1.5;
  const diff = Math.abs(currentPh - ideal);
  return Math.max(0, parseFloat((1 - diff / tolerance).toFixed(2)));
}

/**
 * Calculates Nutrient Fit score (0 to 1) based on N, P, K gap
 */
function calculateNutrientFit(soilData, npkOptimal) {
  if (!soilData || (soilData.N == null && soilData.P == null && soilData.K == null)) {
    return 0.5; // Default score if unmeasured
  }

  const nFit = Math.max(0, 1 - Math.abs((soilData.N || 0) - npkOptimal.N) / npkOptimal.N);
  const pFit = Math.max(0, 1 - Math.abs((soilData.P || 0) - npkOptimal.P) / npkOptimal.P);
  const kFit = Math.max(0, 1 - Math.abs((soilData.K || 0) - npkOptimal.K) / npkOptimal.K);

  const totalFit = (nFit + pFit + kFit) / 3;
  return parseFloat(Math.min(1, Math.max(0, totalFit)).toFixed(2));
}

/**
 * Calculates Climate Fit score (0 to 1) comparing forecast temp & rain to crop requirements
 */
function calculateClimateFit(climateInput, cropClimate) {
  if (!climateInput) return 0.75; // Default baseline

  const temp = climateInput.temp != null ? climateInput.temp : cropClimate.idealTemp;
  const rain = climateInput.rainfall != null ? climateInput.rainfall : cropClimate.minRainfall;

  const tempFit = temp >= cropClimate.minTemp && temp <= cropClimate.maxTemp ? 1.0 : 0.4;
  const rainFit = rain >= cropClimate.minRainfall && rain <= cropClimate.maxRainfall ? 1.0 : 0.5;

  return parseFloat(((tempFit + rainFit) / 2).toFixed(2));
}

/**
 * Computes recommendation for a field and chosen crop using explicit weights & acre scaling
 */
export function calculateRecommendation({ cropId, soilData, climateData, growthStageId, triageResult, inputSource = "manual", fieldAreaAcres = 2.5 }) {
  const crop = CROP_CATALOG[cropId] || CROP_CATALOG.rice;
  const hectares = fieldAreaAcres / 2.471;

  // Step 1 — Hard constraint filter check
  const temp = climateData?.temp ?? crop.climate.idealTemp;
  const rain = climateData?.rainfall ?? crop.climate.minRainfall;
  const meetsHardConstraints = temp >= crop.climate.minTemp - 5 && rain >= crop.climate.minRainfall - 300;

  // Step 2 — Weighted Scoring (Section 8 Formula)
  const phFit = calculatePhFit(soilData?.ph, crop.phRange);
  const nutrientFit = calculateNutrientFit(soilData, crop.npkOptimal);
  const climateFit = calculateClimateFit(climateData, crop.climate);
  const growthStageFit = growthStageId ? 0.85 : 0.70;
  const visualSignal = triageResult?.topConfidence ? triageResult.topConfidence / 100 : 0.50;

  // Weights specified in spec: 0.30 pH, 0.25 Nutrients, 0.20 Climate, 0.15 Growth stage, 0.10 Visual
  const W_PH = 0.30;
  const W_NUTRIENT = 0.25;
  const W_CLIMATE = 0.20;
  const W_STAGE = 0.15;
  const W_VISUAL = 0.10;

  const totalScore = parseFloat(
    (
      phFit * W_PH +
      nutrientFit * W_NUTRIENT +
      climateFit * W_CLIMATE +
      growthStageFit * W_STAGE +
      visualSignal * W_VISUAL
    ).toFixed(3)
  );

  const overallMatchPercent = Math.round(totalScore * 100);

  // Step 3 — NPK Deficit / Fertilizer Strategy Mapping
  const currentN = soilData?.N ?? 40;
  const currentP = soilData?.P ?? 20;
  const currentK = soilData?.K ?? 20;

  const nGapPerHa = Math.max(0, crop.npkOptimal.N - currentN);
  const pGapPerHa = Math.max(0, crop.npkOptimal.P - currentP);
  const kGapPerHa = Math.max(0, crop.npkOptimal.K - currentK);

  // Scaled for farmer's exact field acreage
  const nTotalFieldKg = Math.round(nGapPerHa * hectares);
  const pTotalFieldKg = Math.round(pGapPerHa * hectares);
  const kTotalFieldKg = Math.round(kGapPerHa * hectares);

  const dapPerHaKg = Math.round(pGapPerHa * 2.2);
  const dapTotalFieldKg = Math.round(dapPerHaKg * hectares);

  const ureaPerHaKg = Math.round(nGapPerHa * 2.17);
  const ureaTotalFieldKg = Math.round(ureaPerHaKg * hectares);

  const mopPerHaKg = Math.round(kGapPerHa * 1.6);
  const mopTotalFieldKg = Math.round(mopPerHaKg * hectares);

  // Agronomic Rationale & Recommended Actions
  const strategyOptions = [
    {
      id: "split_npk",
      title: "Split-Dose Targeted NPK (Recommended)",
      type: "Precision Synthetic",
      isRecommended: true,
      nRequirementKg: nTotalFieldKg,
      pRequirementKg: pTotalFieldKg,
      kRequirementKg: kTotalFieldKg,
      fieldAreaAcres,
      estimatedYieldImprovement: "+18% to +24%",
      rationale: `For your ${fieldAreaAcres} Acre field (${hectares.toFixed(2)} ha): Basal application of DAP (${dapTotalFieldKg} kg total [${dapPerHaKg} kg/ha]) at sowing, followed by split Urea top-dressings (${ureaTotalFieldKg} kg total [${ureaPerHaKg} kg/ha]) at tillering & flowering.`,
      dosageSteps: [
        `At Basal/Sowing: Apply full Phosphatic dose (${dapTotalFieldKg} kg DAP total for ${fieldAreaAcres} acres) + half Potassic dose (${Math.round(mopTotalFieldKg * 0.5)} kg MOP total).`,
        `At 20-25 Days (Tillering/V3): Apply 50% Nitrogen top-dressing (${Math.round(ureaTotalFieldKg * 0.5)} kg Urea total for your field).`,
        `At 45-50 Days (Panicle/Tasseling): Apply remaining 50% Nitrogen top-dressing (${Math.round(ureaTotalFieldKg * 0.5)} kg Urea total for your field).`
      ]
    },
    {
      id: "organic_integrated",
      title: "Integrated Organic + Bio-Fertilizer",
      type: "Sustainable / Low Chemical",
      isRecommended: false,
      estimatedYieldImprovement: "+12% to +16%",
      rationale: `Well-decomposed Farmyard Manure (FYM ${Math.round(5 * hectares)} tonnes total for ${fieldAreaAcres} acres) supplemented with Azospirillum / PSB bio-fertilizer slurry treatment.`,
      dosageSteps: [
        `Incorporate FYM ${Math.round(5 * hectares)} tonnes total 3 weeks before land preparation.`,
        `Seed treatment with Azospirillum & PSB @ ${Math.round(200 * fieldAreaAcres)}g total for your ${fieldAreaAcres} acre field.`,
        "Foliar spray of Vermicompost wash or Panchagavya (3%) at 30 & 60 days."
      ]
    },
    {
      id: "foliar_corrective",
      title: "Quick-Action Foliar Micronutrient Spray",
      type: "Emergency / Short-term",
      isRecommended: false,
      estimatedYieldImprovement: "+8% to +12%",
      rationale: `Soluble NPK 19-19-19 (${Math.round(5 * fieldAreaAcres)} kg total dissolved in water) for immediate leaf absorption when soil uptake is restricted.`,
      dosageSteps: [
        `Prepare 19-19-19 solution (${Math.round(5 * fieldAreaAcres)} kg total in ${Math.round(200 * fieldAreaAcres)}L water for ${fieldAreaAcres} acres).`,
        "Spray early morning or late evening.",
        "Repeat spray after 10-12 days if leaf chlorosis persists."
      ]
    }
  ];

  return {
    crop,
    fieldAreaAcres,
    hectares: parseFloat(hectares.toFixed(2)),
    overallMatchPercent,
    meetsHardConstraints,
    mathBreakdown: {
      phFit: { raw: phFit, weight: W_PH, weighted: parseFloat((phFit * W_PH).toFixed(3)) },
      nutrientFit: { raw: nutrientFit, weight: W_NUTRIENT, weighted: parseFloat((nutrientFit * W_NUTRIENT).toFixed(3)) },
      climateFit: { raw: climateFit, weight: W_CLIMATE, weighted: parseFloat((climateFit * W_CLIMATE).toFixed(3)) },
      growthStageFit: { raw: growthStageFit, weight: W_STAGE, weighted: parseFloat((growthStageFit * W_STAGE).toFixed(3)) },
      visualSignal: { raw: visualSignal, weight: W_VISUAL, weighted: parseFloat((visualSignal * W_VISUAL).toFixed(3)) },
      totalScore
    },
    gaps: {
      nGapPerHa, pGapPerHa, kGapPerHa,
      nTotalFieldKg, pTotalFieldKg, kTotalFieldKg
    },
    inputSource,
    isEstimateDerived: inputSource === "estimate",
    strategyOptions
  };
}
