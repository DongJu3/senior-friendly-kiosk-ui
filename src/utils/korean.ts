// 한글 받침 유무에 따라 "을/를"을 붙여 주는 함수
// 예) "콜라" → "콜라를", "감자튀김" → "감자튀김을"
export const withObjectParticle = (word: string): string => {
  const last = word.charCodeAt(word.length - 1)
  // 한글 음절 범위(가 ~ 힣)가 아니면 "을(를)"로 처리
  if (last < 0xac00 || last > 0xd7a3) return `${word}을(를)`
  // 한글은 (코드 - 0xAC00) % 28 === 0 이면 받침이 없다
  const hasBatchim = (last - 0xac00) % 28 !== 0
  return `${word}${hasBatchim ? '을' : '를'}`
}
