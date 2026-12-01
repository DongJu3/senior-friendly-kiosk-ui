import { useRef } from 'react'

// 연속 클릭(더블클릭·더블탭)으로 의도하지 않은 동작이 실행되는 것을 막는 작은 훅 두 개.
// 모든 버튼에 적용하지 않고, 주문 확정·삭제처럼 되돌리기 어려운 버튼에만 쓴다.

// 화면이 열린 직후(기본 0.7초) 들어온 클릭인지 알려 준다.
// 이전 화면 버튼을 빠르게 두 번 누르면 두 번째 클릭이 새 화면의 같은 위치 버튼에 닿는데,
// 화면이 막 열렸을 때의 클릭은 사용자가 내용을 보고 누른 것이 아니므로 무시한다.
// 사용법: const isJustOpened = useJustOpened();  →  onClick={() => { if (isJustOpened()) return; ... }}
export const useJustOpened = (guardMs = 700) => {
  const openedAt = useRef(Date.now()) // 화면(컴포넌트)이 처음 만들어진 시각
  return () => Date.now() - openedAt.current < guardMs
}

// 직전 동작으로부터 짧은 시간(기본 0.5초) 안에 또 호출되었는지 알려 준다. (true 면 무시)
// 삭제 버튼처럼 한 항목이 지워지면 아래 항목이 같은 자리로 올라오는 목록에서,
// 빠른 두 번째 클릭이 다른 항목을 지우는 것을 막는다.
// 허용된 호출은 시각을 기록한다.
export const useRepeatGuard = (guardMs = 500) => {
  const lastAt = useRef(0)
  return () => {
    const now = Date.now()
    if (now - lastAt.current < guardMs) return true
    lastAt.current = now
    return false
  }
}
