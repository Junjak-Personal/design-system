export const whiskyStages = ['nose', 'palate', 'finish'] as const
export type WhiskyStage = (typeof whiskyStages)[number]
export type WhiskyStageNotes = Partial<Record<WhiskyStage, string>>
export const hopGaugeArc = 'M 5 60 A 55 55 0 0 1 115 60'
export const hopMeasures = ['hopAroma', 'bitterness'] as const

export const signatureCopy = {
  ko: { beer:'홉 향과 쓴맛', hopAroma:'홉 향', bitterness:'체감 쓴맛', whisky:'위스키 시음 순서',
    nose:'노즈 (Nose)', palate:'팔레트 (Palate)', finish:'피니시 (Finish)', missing:'미기록' },
  en: { beer:'Hop aroma and bitterness', hopAroma:'Hop aroma', bitterness:'Perceived bitterness', whisky:'Whisky tasting sequence',
    nose:'Nose', palate:'Palate', finish:'Finish', missing:'Unrecorded' },
  ja: { beer:'ホップの香りと苦味', hopAroma:'ホップの香り', bitterness:'感じた苦味', whisky:'ウイスキーのテイスティング',
    nose:'香り', palate:'口に含んで', finish:'余韻', missing:'未記録' },
}

export function changeStage(notes: WhiskyStageNotes, stage: WhiskyStage, value: string): WhiskyStageNotes {
  const next = {...notes}
  if (value) next[stage] = value
  else delete next[stage]
  return next
}
