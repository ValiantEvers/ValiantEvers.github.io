// =====================================================================
// tax.ts — forenklet norsk skattemodell for pensjonsinntekt
// =====================================================================
//
// Modellen bruker 2027-satser, lest i Stortingets skattevedtak for
// inntektsåret 2027 og vedtaket om folketrygdavgifter (Innst. 3 S
// (2026–2027) bokstav A, II og III, vedtatt 14.12.2026), og avstemt mot
// Finansdepartementets tabell «Skattesatser 2027». Skattesystemet endres
// årlig — oppdater konstantene med nytt statsbudsjett, og sjekk revidert
// budsjett i juni: det endret pensjonsfradraget midt i 2026.
//
// Pensjonsinntekt (folketrygd + OTP + IPS + AFP) beskattes som:
//   - Alminnelig inntekt 22 % på inntekt etter minstefradrag og personfradrag
//   - Trygdeavgift 5,1 % (vs 7,5 % på lønn), med 25 %-opptrappingsregel
//     rett over nedre grense
//   - Trinnskatt 1,7–17,9 % på personinntekt
//   - Skattefradrag for pensjonsinntekt (maks 40 750, trappes ned)
//
// ASK-uttak beskattes ikke som pensjon men som aksjegevinst:
//   - 37,84 % på gevinst-andelen (over skjermingsfradrag, som er liten)
//   - Skjermingsfradrag ignoreres i denne forenklingen
//
// =====================================================================

// 2027-tall — verifisert mot vedtaksteksten 2026-12-15. Teksten på siden
// («basert på … satser») leser TAX_YEAR, så året står bare her.
export const TAX_YEAR = 2027

export const ALMINNELIG_INNTEKT_RATE = 0.22

// Personfradrag — trekkes fra alminnelig inntekt før 22 %-satsen
export const PERSONFRADRAG = 121_155

export const TRYGDEAVGIFT_PENSJON_RATE = 0.051
// Nedre grense med opptrappingsregel: avgiften skal ikke overstige 25 % av
// (personinntekt − nedre grense). Glatter overgangen rett over grensen.
export const TRYGDEAVGIFT_NEDRE_GRENSE = 99_650
export const TRYGDEAVGIFT_OPPTRAPPING_RATE = 0.25

// Minstefradrag for pensjonsinntekt
export const MINSTEFRADRAG_RATE = 0.4
export const MINSTEFRADRAG_MAX = 77_950

// Trinnskatt 2027 (trinn 4 og 5 hevet 0,1 pp også i år)
export const TRINNSKATT_BRACKETS: Array<[number, number, number]> = [
  // [low, high, rate]
  [235_150, 331_050, 0.017],
  [331_050, 754_050, 0.04],
  [754_050, 1_019_300, 0.137],
  [1_019_300, 1_525_900, 0.169],
  [1_525_900, Infinity, 0.179],
]

// Skattefradrag for pensjonsinntekt — to-trinns nedtrapping. Beløpene står i
// skattevedtaket § 6-5, satsene (uendret fra 2026) i skatteloven § 16-1
// tredje ledd. NB: i 2026 hang satssidene etter da revidert budsjett endret
// fradraget i juni. Lovteksten er fasit.
export const PENSJONSFRADRAG_MAX = 40_750
export const PENSJONSFRADRAG_TRINN1_GRENSE = 306_250
export const PENSJONSFRADRAG_TRINN2_GRENSE = 457_550
export const PENSJONSFRADRAG_TRINN1_NEDTRAPPING = 0.191
export const PENSJONSFRADRAG_TRINN2_NEDTRAPPING = 0.06

// Aksjegevinstskatt 2027 (oppjustert sats, faktor 1,72 uendret)
export const ASK_GAIN_TAX_RATE = 0.3784

/**
 * Beregn årlig skatt på pensjonsinntekt (folketrygd + OTP + IPS + AFP).
 * Returnerer totalt skattebeløp.
 */
export function calculatePensionTax(annualGrossPensionIncome: number): number {
  if (annualGrossPensionIncome <= 0) return 0

  // Minstefradrag: 40 % av pensjonsinntekt, kapet
  const minstefradrag = Math.min(
    annualGrossPensionIncome * MINSTEFRADRAG_RATE,
    MINSTEFRADRAG_MAX,
  )
  // Personfradrag trekkes fra alminnelig inntekt før 22 %-satsen
  const alminneligInntekt = Math.max(
    0,
    annualGrossPensionIncome - minstefradrag - PERSONFRADRAG,
  )
  const inntektsskatt = alminneligInntekt * ALMINNELIG_INNTEKT_RATE

  // Trygdeavgift: 5,1 % av brutto pensjon, men aldri mer enn 25 % av
  // inntekten over nedre grense (opptrappingsregelen). Under grensen = 0.
  const trygdeavgift = Math.max(
    0,
    Math.min(
      annualGrossPensionIncome * TRYGDEAVGIFT_PENSJON_RATE,
      TRYGDEAVGIFT_OPPTRAPPING_RATE *
        (annualGrossPensionIncome - TRYGDEAVGIFT_NEDRE_GRENSE),
    ),
  )

  // Trinnskatt på personinntekt (= brutto pensjonsinntekt)
  let trinnskatt = 0
  for (const [low, high, rate] of TRINNSKATT_BRACKETS) {
    if (annualGrossPensionIncome > low) {
      trinnskatt += (Math.min(annualGrossPensionIncome, high) - low) * rate
    }
  }

  // Skattefradrag for pensjonsinntekt (trappes ned)
  let pensjonsfradrag = 0
  if (annualGrossPensionIncome <= PENSJONSFRADRAG_TRINN1_GRENSE) {
    pensjonsfradrag = PENSJONSFRADRAG_MAX
  } else if (annualGrossPensionIncome <= PENSJONSFRADRAG_TRINN2_GRENSE) {
    pensjonsfradrag = Math.max(
      0,
      PENSJONSFRADRAG_MAX -
        (annualGrossPensionIncome - PENSJONSFRADRAG_TRINN1_GRENSE) *
          PENSJONSFRADRAG_TRINN1_NEDTRAPPING,
    )
  } else {
    const trinn1Reduksjon =
      (PENSJONSFRADRAG_TRINN2_GRENSE - PENSJONSFRADRAG_TRINN1_GRENSE) *
      PENSJONSFRADRAG_TRINN1_NEDTRAPPING
    const trinn2Reduksjon =
      (annualGrossPensionIncome - PENSJONSFRADRAG_TRINN2_GRENSE) *
      PENSJONSFRADRAG_TRINN2_NEDTRAPPING
    pensjonsfradrag = Math.max(
      0,
      PENSJONSFRADRAG_MAX - trinn1Reduksjon - trinn2Reduksjon,
    )
  }

  return Math.max(0, inntektsskatt + trygdeavgift + trinnskatt - pensjonsfradrag)
}

/**
 * Beregn skatt på årlig ASK-uttak. Skatten er kun på gevinstandelen.
 * gevinstAndel: 0–1, andel av uttaket som er urealisert gevinst (resten er innskutt kapital).
 */
export function calculateAskTax(annualAskWithdrawal: number, gevinstAndel: number): number {
  if (annualAskWithdrawal <= 0) return 0
  const taxableAmount = annualAskWithdrawal * Math.max(0, Math.min(1, gevinstAndel))
  return taxableAmount * ASK_GAIN_TAX_RATE
}
