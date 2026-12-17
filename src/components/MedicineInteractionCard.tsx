import React, { useState } from 'react'
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FlaskConical,
  HeartPulse,
  IndianRupee,
  Pill,
  ShieldAlert,
  Siren,
  Stethoscope,
  Target,
  Utensils,
} from 'lucide-react'
import { MedicineAnalysisResult } from '../types/food'

interface MedicineInteractionCardProps {
  data: MedicineAnalysisResult
  onReset?: () => void
}

export default function MedicineInteractionCard({ data, onReset }: MedicineInteractionCardProps) {
  const [showSafetyStandards, setShowSafetyStandards] = useState(true)
  const [showPharmacology, setShowPharmacology] = useState(false)
  const [showExcipients, setShowExcipients] = useState(false)
  const [showAllExcipients, setShowAllExcipients] = useState(false)

  const excipients = data.excipients_and_additives || []
  const visibleExcipients = showAllExcipients ? excipients : excipients.slice(0, 4)

  return (
    <div className="space-y-4 animate-fade-in-up">
      {/* Top 3-Second Verdict Header Card */}
      <div className="rounded-3xl bg-white shadow-card border border-gray-100 p-5">
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 mb-1.5">
              <Pill className="w-3.5 h-3.5 shrink-0" />
              <span>{data.therapeutic_category || 'Pharmaceutical Medication'}</span>
            </span>
            <h2 className="text-xl font-black text-gray-950 tracking-tight truncate">
              {data.medicine_name}
            </h2>
            <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-bold text-gray-700 bg-gray-100 px-2.5 py-0.5 rounded-lg">
                Salt: {data.active_salt}
              </span>
              {data.strength && (
                <span className="text-xs font-semibold text-gray-600 bg-gray-50 px-2.5 py-0.5 rounded-lg border border-gray-200">
                  {data.strength}
                </span>
              )}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl shrink-0 font-black border border-blue-100 shadow-xs">
            Rx
          </div>
        </div>

        {/* Common Medical Uses Summary */}
        {data.common_uses && (
          <div className="mt-3.5 pt-3 border-t border-gray-100">
            <span className="text-xs font-extrabold uppercase tracking-wider text-gray-500 block mb-1">
              General Clinical Indication
            </span>
            <p className="text-xs text-gray-700 font-medium leading-relaxed">
              {data.common_uses}
            </p>
          </div>
        )}
      </div>

      {/* Why This Medicine Is Used & Target Symptoms (Always visible) */}
      {data.clinical_guidance && (
        <div className="rounded-3xl bg-white shadow-card border border-gray-100 p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Target className="w-5 h-5 text-blue-600 shrink-0" />
              <div className="min-w-0">
                <h3 className="text-xs font-black uppercase tracking-wider text-gray-900">
                  Why This Medicine Is Used &amp; Symptoms
                </h3>
                <p className="text-xs text-gray-500 font-medium">
                  Physician indications &amp; clinical symptoms treated
                </p>
              </div>
            </div>
            <span className="text-[11px] font-black uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
              Medical Purpose
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-800">
            <span className="text-xs font-black uppercase tracking-wider text-blue-900 dark:text-blue-300 block mb-1">
              Primary Medical Indication
            </span>
            <p className="text-xs text-blue-950 dark:text-blue-100 font-medium leading-relaxed">
              {data.clinical_guidance.why_used}
            </p>
          </div>

          {data.clinical_guidance.symptoms_treated && data.clinical_guidance.symptoms_treated.length > 0 && (
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-gray-600 block mb-2">
                Target Symptoms Relieved:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {data.clinical_guidance.symptoms_treated.map((sym, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-800 bg-gray-50 border border-gray-200/80 px-2.5 py-1 rounded-xl"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{sym}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Food & Meal Timing Banner */}
      <div className="rounded-3xl bg-emerald-500/10 border border-emerald-500/30 p-5">
        <div className="flex items-center gap-2 mb-2">
          <Utensils className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
          <h3 className="text-xs font-extrabold text-emerald-950 dark:text-emerald-300 uppercase tracking-wider">
            Meal Timing &amp; Administration
          </h3>
        </div>
        <p className="text-sm font-black text-emerald-950 dark:text-emerald-100 leading-relaxed">
          {data.meal_timing}
        </p>
      </div>

      {/* Food-Drug Conflicts & Interactions */}
      {data.food_drug_interactions && data.food_drug_interactions.length > 0 && (
        <div className="rounded-3xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
            <h3 className="text-xs font-extrabold text-rose-950 dark:text-rose-200 uppercase tracking-wider">
              Food &amp; Beverage Conflicts ({data.food_drug_interactions.length})
            </h3>
          </div>
          <div className="space-y-2.5">
            {data.food_drug_interactions.map((item, idx) => (
              <div key={idx} className="p-3 bg-white rounded-2xl border border-rose-100 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-gray-950">{item.food_or_beverage}</span>
                  <span className="text-[11px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 shrink-0">
                    {item.severity}
                  </span>
                </div>
                <p className="text-xs text-rose-900 dark:text-rose-200 font-medium mt-1 leading-relaxed">
                  {item.interaction}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Collapsible Section 1: Medical Standards & Safety Guidance (Default Open for Safety) */}
      {data.clinical_guidance && (
        <div className="rounded-3xl bg-white shadow-card border border-gray-100 p-5 space-y-3.5">
          <button
            type="button"
            onClick={() => setShowSafetyStandards((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
            aria-expanded={showSafetyStandards}
          >
            <div className="flex items-center gap-2 min-w-0">
              <Stethoscope className="w-5 h-5 text-indigo-600 shrink-0" />
              <div className="min-w-0">
                <h3 className="text-xs font-black uppercase tracking-wider text-gray-900">
                  Medical Standards &amp; Safety Guidance
                </h3>
                <p className="text-xs text-gray-500 font-medium">
                  Dosage, contraindications &amp; emergency red flags
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[11px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                Clinical
              </span>
              {showSafetyStandards ? (
                <ChevronUp className="w-4 h-4 text-gray-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-gray-500" />
              )}
            </div>
          </button>

          {showSafetyStandards && (
            <div className="space-y-3.5 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200/70">
                  <span className="text-xs font-black uppercase tracking-wider text-gray-500 block mb-1">
                    Pharmacological Drug Class
                  </span>
                  <p className="text-xs font-bold text-gray-900 leading-snug">
                    {data.clinical_guidance.clinical_drug_class}
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200/70">
                  <span className="text-xs font-black uppercase tracking-wider text-gray-500 block mb-1">
                    Educational Dosage Guideline
                  </span>
                  <p className="text-xs font-bold text-gray-900 leading-snug">
                    {data.clinical_guidance.typical_dosage_instruction}
                  </p>
                </div>
              </div>

              {data.clinical_guidance.contraindications && data.clinical_guidance.contraindications.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800">
                  <div className="flex items-center gap-1.5 mb-2">
                    <Ban className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                    <h4 className="text-xs font-extrabold text-amber-950 dark:text-amber-200 uppercase tracking-wide">
                      Contraindications (Who Should NOT Take It)
                    </h4>
                  </div>
                  <ul className="space-y-1.5 text-xs text-amber-950 dark:text-amber-100 font-medium leading-relaxed">
                    {data.clinical_guidance.contraindications.map((c, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-amber-700 dark:text-amber-400 font-bold shrink-0">•</span>
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {data.clinical_guidance.when_to_see_doctor_urgently &&
                data.clinical_guidance.when_to_see_doctor_urgently.length > 0 && (
                  <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
                    <div className="flex items-center gap-1.5 mb-2">
                      <Siren className="w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0" />
                      <h4 className="text-xs font-extrabold text-rose-950 dark:text-rose-200 uppercase tracking-wide">
                        Seek Immediate Medical Help If Experiencing:
                      </h4>
                    </div>
                    <ul className="space-y-1.5 text-xs text-rose-950 dark:text-rose-100 font-medium leading-relaxed">
                      {data.clinical_guidance.when_to_see_doctor_urgently.map((rf, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5" />
                          <span>{rf}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

              {data.clinical_guidance.missed_dose_advice && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-600 mb-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Missed Dose Protocol</span>
                  </span>
                  <p className="text-xs text-slate-800 font-medium leading-relaxed">
                    {data.clinical_guidance.missed_dose_advice}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Collapsible Section 2: Biological Pharmacology & Organ Pathway (Progressive Disclosure) */}
      {data.pharmacological_profile && (
        <div className="rounded-3xl bg-white shadow-card border border-gray-100 p-5">
          <button
            type="button"
            onClick={() => setShowPharmacology((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
            aria-expanded={showPharmacology}
          >
            <div className="flex items-center gap-2 min-w-0">
              <HeartPulse className="w-5 h-5 text-indigo-600 shrink-0" />
              <div className="min-w-0">
                <h3 className="text-xs font-extrabold text-gray-900 uppercase tracking-wider">
                  Pharmacology &amp; Organ Pathway
                </h3>
                <p className="text-xs text-gray-500 font-medium">
                  {showPharmacology ? 'Mechanism, liver, kidney & stomach effects' : 'Tap to inspect liver, kidney & stomach pathways'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[11px] font-black uppercase px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                Metabolism
              </span>
              {showPharmacology ? (
                <ChevronUp className="w-4 h-4 text-gray-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-gray-500" />
              )}
            </div>
          </button>

          {showPharmacology && (
            <div className="space-y-3.5 pt-3.5 mt-3.5 border-t border-gray-100">
              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200/80">
                <span className="text-xs font-black uppercase tracking-wider text-slate-500 block mb-1">
                  Mechanism of Action
                </span>
                <p className="text-xs text-slate-800 font-medium leading-relaxed">
                  {data.pharmacological_profile.mechanism_of_action}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="p-3 rounded-2xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800">
                  <span className="text-xs font-black text-amber-950 dark:text-amber-300 uppercase tracking-wide block mb-1">
                    Liver Pathway
                  </span>
                  <p className="text-xs text-amber-900 dark:text-amber-100 leading-relaxed font-medium">
                    {data.pharmacological_profile.organ_impact.liver}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-sky-50/60 dark:bg-sky-950/30 border border-sky-200/70 dark:border-sky-800">
                  <span className="text-xs font-black text-sky-950 dark:text-sky-300 uppercase tracking-wide block mb-1">
                    Kidney Clearance
                  </span>
                  <p className="text-xs text-sky-900 dark:text-sky-100 leading-relaxed font-medium">
                    {data.pharmacological_profile.organ_impact.kidneys}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800">
                  <span className="text-xs font-black text-emerald-950 dark:text-emerald-300 uppercase tracking-wide block mb-1">
                    Stomach Lining
                  </span>
                  <p className="text-xs text-emerald-900 dark:text-emerald-100 leading-relaxed font-medium">
                    {data.pharmacological_profile.organ_impact.stomach}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Collapsible Section 3: Inactive Excipients & Hidden Chemical Additives */}
      {excipients.length > 0 && (
        <div className="rounded-3xl bg-white shadow-card border border-gray-100 p-5">
          <button
            type="button"
            onClick={() => setShowExcipients((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
            aria-expanded={showExcipients}
          >
            <div className="flex items-center gap-2 min-w-0">
              <FlaskConical className="w-5 h-5 text-teal-600 shrink-0" />
              <div className="min-w-0">
                <h3 className="text-xs font-extrabold text-gray-900 uppercase tracking-wider">
                  Inactive Excipients &amp; Additives ({excipients.length})
                </h3>
                <p className="text-xs text-gray-500 font-medium">
                  {showExcipients ? 'Binders, coatings & preservatives' : 'Tap to inspect tablet binders, coatings & dyes'}
                </p>
              </div>
            </div>
            {showExcipients ? (
              <ChevronUp className="w-4 h-4 text-gray-500 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-500 shrink-0" />
            )}
          </button>

          {showExcipients && (
            <div className="space-y-3 pt-3.5 mt-3.5 border-t border-gray-100">
              <p className="text-xs text-gray-600 leading-relaxed">
                Formulation excipients (coatings, binders, preservatives) do not provide therapeutic action but may trigger allergies or dietary restrictions.
              </p>

              <div className="space-y-2">
                {visibleExcipients.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-gray-50 border border-gray-200/70 flex flex-col gap-1 transition-all"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-gray-950">{item.name}</span>
                      <span className="text-[11px] font-bold text-gray-600 bg-white px-2 py-0.5 rounded-md border border-gray-200 shrink-0">
                        {item.category}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed font-medium">
                      {item.concern}
                    </p>
                  </div>
                ))}
              </div>

              {excipients.length > 4 && (
                <button
                  type="button"
                  onClick={() => setShowAllExcipients(!showAllExcipients)}
                  className="w-full py-2 text-center text-xs font-extrabold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
                >
                  {showAllExcipients ? 'Show Less Excipients ▲' : `View All ${excipients.length} Excipients ▼`}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Generic Salt & Jan Aushadhi Affordable Alternative */}
      {data.generic_salt_name && (
        <div className="rounded-3xl bg-white shadow-card border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-2">
            <IndianRupee className="w-4 h-4 text-emerald-600 shrink-0" />
            <h3 className="text-xs font-extrabold text-gray-900 uppercase tracking-wider">
              Generic Jan Aushadhi Salt Equivalent
            </h3>
          </div>
          <p className="text-xs font-bold text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 rounded-xl border border-emerald-200/70 dark:border-emerald-800">
            {data.generic_salt_name}
          </p>
          <p className="text-xs text-gray-600 font-medium mt-2 leading-relaxed">
            Pradhan Mantri Jan Aushadhi generic formulations contain identical active salts at up to 70–85% lower cost. Consult your pharmacist for substitution.
          </p>
        </div>
      )}

      {/* Side Effects & Safety Warning */}
      <div className="rounded-3xl bg-gray-50 border border-gray-200/80 p-5">
        <div className="flex items-center gap-1.5 mb-2">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
          <h3 className="text-xs font-extrabold text-gray-700 uppercase tracking-wider">
            Safety Profile &amp; Common Side Effects
          </h3>
        </div>
        {data.common_side_effects && data.common_side_effects.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {data.common_side_effects.map((effect, idx) => (
              <span
                key={idx}
                className="text-xs font-semibold bg-white border border-gray-200 text-gray-700 px-2.5 py-1 rounded-xl"
              >
                • {effect}
              </span>
            ))}
          </div>
        )}
        {data.key_safety_warning && (
          <p className="text-xs font-bold text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 p-2.5 rounded-xl border border-amber-200/80 dark:border-amber-800 leading-relaxed">
            {data.key_safety_warning}
          </p>
        )}
      </div>

      {/* Regulatory Clinical Disclaimer */}
      <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800 text-center">
        <p className="text-xs text-amber-950 dark:text-amber-100 font-medium leading-relaxed">
          {data.disclaimer}
        </p>
      </div>

      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="w-full py-3.5 px-4 rounded-2xl bg-gray-900 hover:bg-black active:scale-[0.98] text-white text-xs font-bold transition-all shadow-md cursor-pointer"
        >
          ← Scan Another Medication
        </button>
      )}
    </div>
  )
}
