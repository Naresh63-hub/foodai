export interface Per100gNutrition {
  sugars_g: number | null
  salt_g: number | null
  fat_g: number | null
  proteins_g: number | null
  fiber_g: number | null
  carbohydrates_g?: number | null
  saturated_fat_g?: number | null
  energy_kcal_100g?: number | null
}

export interface PerServingNutrition {
  sugars_g: number | null
  salt_g: number | null
  fat_g: number | null
  proteins_g: number | null
  fiber_g: number | null
}

export interface PctByWeightNutrition {
  sugars_pct: number | null
  salt_pct: number | null
  fat_pct: number | null
  proteins_pct: number | null
  fiber_pct: number | null
}

export interface NutritionBreakdown {
  per_100g: Per100gNutrition
  per_serving: PerServingNutrition
  pct_by_weight: PctByWeightNutrition
}

export interface IngredientAnalysis {
  id: number | string
  name: string
  category: string
  amount_g: number | null
  amount_display?: string
  purpose_text: string
  concern_text: string
  simple_explanation?: string
  regulatory_refs: {
    fssai?: string
    who_jecfa?: string
    adi_mg_per_kg?: number | null
    food_limit_mg_per_kg?: number | null
    user_daily_limit_mg?: number | null
    regulatory_status?: string
    adi_limit?: string
    [key: string]: any
  }
}

export interface SummaryInfo {
  summary: string
  key_highlights: string[]
  age_insights: string[]
  scientific_note: string
  disclaimer: string
}

export interface ProductData {
  id?: number
  barcode: string | null
  product_name: string
  brands: string
  ingredients_text: string
  serving_size: string
  product_weight_g: number | null
  source: string
  categories_tags: string[]
  image_url?: string | null
}

export interface HealthWarning {
  condition: string
  condition_title: string
  severity: 'danger' | 'warning' | 'info'
  badge: string
  title: string
  message: string
  action: string
  scientific_ref: string
}

export interface HealthierSwap {
  name: string
  category: string
  benefits: string
  why_better: string
  calories_density: string
  nova_group: number
}

export interface FOPNLWarning {
  type: 'HIGH_SUGAR' | 'HIGH_SALT' | 'HIGH_FAT' | string
  badge: string
  icon: string
  color: string
  title: string
  description: string
  threshold_exceeded: string
}

export interface DamageControlStep {
  icon: string
  action: string
  rationale: string
}

export interface DamageControlAdvice {
  headline: string
  portion_limit: string
  mitigation_steps: DamageControlStep[]
  disclaimer?: string
}

export interface DisguisedIngredients {
  total_disguised_count: number
  hidden_sugars: string[]
  hidden_salts: string[]
  hidden_fats: string[]
  summary: string
}

export interface GlycemicResponse {
  tier: string
  spike_score: number
  curve_shape: 'sharp_spike' | 'moderate_rise' | 'flat_sustained' | string
  buffering_quality: string
  sugars_100g: number
  fiber_100g: number
  protein_100g: number
  explanation: string
}

export interface ProductAnalysisResult {
  product: ProductData
  nutrition: NutritionBreakdown
  ingredients: IngredientAnalysis[]
  processing_level: 'minimally_processed' | 'processed' | 'highly_processed' | 'ultra_processed' | string
  verdict: string
  additives_count: number
  has_unknown_amount_count: number
  processing_level_label: {
    key: string
    label: string
  }
  summary_info?: SummaryInfo
  dna_breakdown?: Record<string, number>
  health_warnings?: HealthWarning[]
  healthier_swaps?: HealthierSwap[]
  fopnl_warnings?: FOPNLWarning[]
  damage_control?: DamageControlAdvice
  disguised_ingredients?: DisguisedIngredients
  glycemic_response?: GlycemicResponse
}

export interface ComparisonResult {
  product_1: ProductAnalysisResult
  product_2: ProductAnalysisResult
  comparison: {
    sugar_diff_g: number
    salt_diff_g: number
    fat_diff_g: number
    protein_diff_g: number
    better_choice_index: 1 | 2
    better_choice_product_name: string
    rationale: string
  }
}

export interface AdditiveReferenceItem {
  id: number
  code: string
  common_name: string
  category: string
  fssai_ref: string
  who_jecfa_ref: string
  adi_mg_per_kg: number | null
  food_limit_mg_per_kg: number | null
  notes: string
  calculated_user_exposure_mg_per_day?: number | null
  explanation?: string
}

export interface UserProfileData {
  full_name?: string
  age: number | null
  body_weight_kg: number | null
  height_cm?: number | null
  gender?: string
  activity_level?: string
  dietary_preference?: string
  health_goal?: string
  goal_pace?: string
  target_weight_kg?: number | null
  daily_calorie_goal?: number | null
  eating_habit?: string
  daily_habits?: string[]
  bmi_standard?: 'who' | 'asian' | string
  allergies_notes?: string
  health_conditions?: string[]
}

export interface DailyFoodLogItem {
  id: string
  timestamp: string
  product_name: string
  barcode?: string
  portion_g: number
  sugars_g: number
  salt_g: number
  fat_g: number
  additives_count: number
  processing_level: string
}

export interface GroceryCartItem {
  id: string
  barcode?: string
  product_name: string
  brands: string
  processing_level: string
  sugars_100g: number
  salt_100g: number
  fat_100g: number
  additives_count: number
  has_palm_oil: boolean
  healthier_swap?: string
}

// ============================================================================
// PERSONAL CARE & COSMETICS
// ============================================================================

export interface CareHarmfulIngredient {
  name: string
  hazard_severity: 'Low' | 'Moderate' | 'High' | string
  category: string
  concern: string
}

export interface CareBeneficialIngredient {
  name: string
  benefit: string
}

export interface CareSkinCompatibility {
  dry_skin: boolean
  oily_acne_prone: boolean
  sensitive_skin: boolean
  normal_skin: boolean
}

export interface CareCleanSwap {
  name: string
  category: string
  why_better: string
}

export interface CareIngredientDetail {
  name: string
  safety_rating: 'safe' | 'caution' | 'hazardous' | string
  function: string
  comedogenic_score: number
  explanation: string
  regulatory_flags?: string[]
}

export interface CareHazardSummary {
  total_ingredients: number
  safe_count: number
  moderate_hazard_count: number
  high_hazard_count: number
}

export interface CareAnalysisResult {
  product_name: string
  product_category: string
  clean_score: number
  hazard_level: string
  comedogenic_rating: number
  harmful_ingredients: CareHarmfulIngredient[]
  beneficial_ingredients: CareBeneficialIngredient[]
  all_ingredients_breakdown?: CareIngredientDetail[]
  hazard_summary?: CareHazardSummary
  skin_compatibility: CareSkinCompatibility
  clean_swaps: CareCleanSwap[]
  data_source?: string
  disclaimer: string
}

// ============================================================================
// MEDICINE & FOOD-DRUG INTERACTIONS
// ============================================================================

export interface FoodDrugInteraction {
  food_or_beverage: string
  severity: string
  interaction: string
}

export interface MedicineOrganImpact {
  liver: string
  kidneys: string
  stomach: string
}

export interface MedicinePharmaProfile {
  mechanism_of_action: string
  organ_impact: MedicineOrganImpact
}

export interface MedicineExcipient {
  name: string
  category: string
  concern: string
}

export interface MedicineClinicalGuidance {
  why_used: string
  symptoms_treated: string[]
  clinical_drug_class: string
  typical_dosage_instruction: string
  contraindications: string[]
  when_to_see_doctor_urgently: string[]
  missed_dose_advice: string
}

export interface MedicineAnalysisResult {
  medicine_name: string
  active_salt: string
  strength: string
  therapeutic_category: string
  common_uses: string
  meal_timing: string
  food_drug_interactions: FoodDrugInteraction[]
  pharmacological_profile?: MedicinePharmaProfile
  excipients_and_additives?: MedicineExcipient[]
  clinical_guidance?: MedicineClinicalGuidance
  alcohol_contraindicated: boolean
  generic_salt_name: string
  common_side_effects: string[]
  key_safety_warning: string
  data_source?: string
  disclaimer: string
}

// ============================================================================
// SYMPTOM GUIDE & DOCTOR PREPARATION
// ============================================================================

export interface SymptomGuideResult {
  triage_level: string
  overview: string
  questions_for_doctor: string[]
  home_comfort_measures: string[]
  red_flag_warnings: string[]
  data_source?: string
  disclaimer: string
}

