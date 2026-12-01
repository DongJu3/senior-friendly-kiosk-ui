import { useEffect } from 'react'
import { useVoice } from '../context/VoiceContext'

interface ScreenGuideOptions {
  // 이 값이 바뀔 때만 자동 재생한다. (예: 세트가 바뀌면 다시 안내) 기본은 화면이 열릴 때 한 번.
  key?: string | number
  // false 이면 화면이 열릴 때 자동 재생하지 않고 다시 듣기/도움말용으로만 등록한다.
  autoplay?: boolean
  // true 이면 "쉬운 주문 선택 첫 안내"를 막 읽은 직후에는 자동 재생을 건너뛴다.
  // 첫 안내가 이 화면의 내용까지 포함하고 있어서, 곧바로 다시 읽으며 끊어 버리는 것을 막기 위함.
  // (이 옵션이 없는 다른 화면은 영향을 받지 않는다)
  skipAfterFirstGuide?: boolean
}

// 화면마다 한 줄로 쓰는 훅: 안내 문구를 등록하고, 화면이 열릴 때 한 번 읽어 준다.
// guide: 화면이 열릴 때 읽는 문구 / help: 도움말 버튼을 눌렀을 때 읽는 문구
export const useScreenGuide = (guide: string, help: string, options: ScreenGuideOptions = {}) => {
  const { key = '', autoplay = true, skipAfterFirstGuide = false } = options
  const voice = useVoice()

  // 다시 듣기·도움말 버튼이 항상 최신 문구를 읽도록 매 렌더마다 등록한다. (소리는 나지 않음)
  useEffect(() => {
    voice.registerGuide(guide, help)
  })

  // 자동 재생은 화면이 열릴 때(또는 key가 바뀔 때)만 실행한다.
  // 문구 안의 금액 등이 바뀌어 리렌더링되어도 같은 안내가 반복되지 않는다.
  useEffect(() => {
    if (skipAfterFirstGuide && voice.wasJustActivated()) return
    if (autoplay && voice.isEnabled()) voice.speak(guide)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
}
