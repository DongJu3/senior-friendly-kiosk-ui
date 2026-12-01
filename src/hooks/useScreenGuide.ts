import { useEffect } from 'react'
import { useVoice } from '../context/VoiceContext'

interface ScreenGuideOptions {
  // 이 값이 바뀔 때만 자동 재생한다. (예: 세트가 바뀌면 다시 안내) 기본은 화면이 열릴 때 한 번.
  key?: string | number
  // false 이면 화면이 열릴 때 자동 재생하지 않고 다시 듣기/도움말용으로만 등록한다.
  autoplay?: boolean
}

// 화면마다 한 줄로 쓰는 훅: 안내 문구를 등록하고, 화면이 열릴 때 한 번 읽어 준다.
// guide: 화면이 열릴 때 읽는 문구 / help: 도움말 버튼을 눌렀을 때 읽는 문구
export const useScreenGuide = (guide: string, help: string, options: ScreenGuideOptions = {}) => {
  const { key = '', autoplay = true } = options
  const voice = useVoice()

  // 다시 듣기·도움말 버튼이 항상 최신 문구를 읽도록 매 렌더마다 등록한다. (소리는 나지 않음)
  useEffect(() => {
    voice.registerGuide(guide, help)
  })

  // 자동 재생은 화면이 열릴 때(또는 key가 바뀔 때)만 실행한다.
  // 문구 안의 금액 등이 바뀌어 리렌더링되어도 같은 안내가 반복되지 않는다.
  useEffect(() => {
    if (autoplay && voice.isEnabled()) voice.speak(guide)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
}
