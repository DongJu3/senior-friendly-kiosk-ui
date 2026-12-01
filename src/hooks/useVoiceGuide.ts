import { useCallback, useEffect, useRef, useState } from 'react'

// 음성 설정값 (속도는 접근성 설정의 voiceRate 를 사용하고, 음높이·볼륨은 고정)
const VOICE_PITCH = 1.0 // 음높이
const VOICE_VOLUME = 1.0 // 볼륨
const CAPTION_MS = 8000 // 음성을 못 쓸 때 안내 문구를 화면에 보여 주는 시간

// 브라우저가 음성 합성(SpeechSynthesis)을 지원하는지 확인
const isSpeechSupported = (): boolean =>
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  typeof SpeechSynthesisUtterance !== 'undefined'

// 한국어 음성 중 가장 자연스러운 것을 고른다. 한국어 음성이 없으면 null.
// 점수가 높을수록 우선: Edge의 Natural/Online 음성 > Google 음성 > 그 외
const pickKoreanVoice = (voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null => {
  const korean = voices.filter(v => v.lang.replace('_', '-').toLowerCase().startsWith('ko'))
  if (korean.length === 0) return null

  const score = (v: SpeechSynthesisVoice) => {
    const name = v.name.toLowerCase()
    let s = 0
    if (name.includes('natural')) s += 4
    if (name.includes('online')) s += 3
    if (name.includes('google')) s += 2
    if (name.includes('yuna') || name.includes('sunhi')) s += 2
    if (v.lang.replace('_', '-').toLowerCase() === 'ko-kr') s += 1
    return s
  }
  return korean.reduce((best, v) => (score(v) > score(best) ? v : best))
}

// 음성 재생을 관리하는 훅 입력값: 켜짐 여부와 속도는 주문 상태(OrderContext)가 가지고 있다.
interface VoiceGuideOptions {
  enabled: boolean // 음성 안내 켜짐 여부 (OrderContext.voiceEnabled)
  rate: number // 재생 속도 (OrderContext.voiceRate)
  setEnabled: (enabled: boolean) => void // 켜기/끄기 버튼이 값을 바꿀 때 사용
}

// 음성 안내 전체를 관리하는 훅 (VoiceContext에서 한 번만 만들어 모든 화면이 공유한다)
// 켜짐 여부와 속도는 이 훅이 따로 저장하지 않고 위 입력값을 그대로 사용한다. (상태 중복 방지)
export const useVoiceGuide = ({ enabled, rate, setEnabled }: VoiceGuideOptions) => {
  const supported = isSpeechSupported()

  // 클릭 직후 같은 순간에 바로 읽을 수 있도록 켜짐 여부와 속도를 ref에도 반영해 둔다.
  // (state 는 다음 렌더링 때 바뀌지만 ref 는 즉시 바뀐다. 값의 출처는 입력값 하나뿐이다.)
  const enabledRef = useRef(enabled)
  const rateRef = useRef(rate)

  // 음성을 못 쓸 때 화면에 대신 보여 줄 안내 문구
  const [caption, setCaption] = useState('')
  const captionTimer = useRef<number | undefined>(undefined)

  // 지금 화면의 안내 문구와 도움말 문구 (화면이 등록한다)
  const guideRef = useRef({ guide: '', help: '' })

  // 재생 중인 발화 객체를 잡아 둔다. (일부 브라우저는 참조가 없으면 재생 도중 사라지는 버그가 있음)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  const showCaption = useCallback((text: string) => {
    setCaption(text)
    window.clearTimeout(captionTimer.current)
    captionTimer.current = window.setTimeout(() => setCaption(''), CAPTION_MS)
  }, [])

  const stop = useCallback(() => {
    if (!isSpeechSupported()) return
    try {
      window.speechSynthesis.cancel()
    } catch {
      // 음성 정지에 실패해도 주문에는 영향이 없으므로 무시
    }
  }, [])

  // 입력값이 바뀌면 ref 를 맞추고, 음성 안내가 꺼지면 재생 중인 음성과 화면 문구를 지운다.
  useEffect(() => {
    enabledRef.current = enabled
    if (!enabled) {
      stop()
      setCaption('')
    }
  }, [enabled, stop])

  useEffect(() => {
    rateRef.current = rate
  }, [rate])

  // 음성 목록은 브라우저가 나중에 불러오는 경우가 있다.
  // 미리 한 번 요청해 두고, 목록이 바뀌면(voiceschanged) 다시 요청한다.
  // 재생할 때마다 getVoices()로 최신 목록을 읽으므로 늦게 로드돼도 다음 재생부터 반영된다.
  useEffect(() => {
    if (!isSpeechSupported()) return
    const synth = window.speechSynthesis
    synth.getVoices()
    const onVoicesChanged = () => synth.getVoices()
    synth.addEventListener('voiceschanged', onVoicesChanged)
    return () => {
      synth.removeEventListener('voiceschanged', onVoicesChanged)
      synth.cancel()
      window.clearTimeout(captionTimer.current)
    }
  }, [])

  // 글을 읽어 준다. 항상 이전 음성을 먼저 멈추므로 음성이 겹치거나 쌓이지 않는다.
  // force=true 이면 "음성 안내 꺼짐" 상태에서도 읽는다. (다시 듣기, 도움말 버튼용)
  const speak = useCallback(
    (text: string, force = false) => {
      if (!text) return
      if (!force && !enabledRef.current) return

      // 지원하지 않는 브라우저: 소리 대신 화면에 문구를 보여 준다.
      if (!isSpeechSupported()) {
        showCaption(text)
        return
      }

      try {
        const synth = window.speechSynthesis
        synth.cancel() // 기존 음성 중단

        const voices = synth.getVoices()
        const voice = pickKoreanVoice(voices)
        // 목록이 이미 불러와졌는데 한국어 음성이 없으면 → 화면 문구로 대체
        if (voices.length > 0 && !voice) {
          showCaption(text)
          return
        }

        const utterance = new SpeechSynthesisUtterance(text)
        utterance.lang = 'ko-KR'
        if (voice) utterance.voice = voice
        utterance.rate = rateRef.current
        utterance.pitch = VOICE_PITCH
        utterance.volume = VOICE_VOLUME
        utterance.onerror = event => {
          // 다른 음성으로 바뀌어 중단된 경우는 정상이므로 제외
          if (event.error !== 'interrupted' && event.error !== 'canceled') showCaption(text)
        }
        utteranceRef.current = utterance
        synth.speak(utterance) // 재생이 끝나길 기다리지 않는다. (화면 이동을 막지 않음)
      } catch {
        showCaption(text)
      }
    },
    [showCaption]
  )

  // 첫 안내를 읽은 시각. 바로 다음 화면이 열리면서 자동 안내가 그 첫 안내를 끊고 같은 말을 또 하지 않도록 쓴다.
  const activatedAtRef = useRef(0)

  // 쉬운 주문을 선택한 순간(버튼 클릭 안에서) 호출: 음성 안내를 켜고 첫 안내를 읽는다.
  const activate = useCallback(
    (firstMessage: string) => {
      enabledRef.current = true
      activatedAtRef.current = Date.now()
      setEnabled(true)
      speak(firstMessage)
    },
    [speak, setEnabled]
  )

  // 첫 안내를 읽은 지 얼마 안 되었는지(기본 1.5초 이내). 화면 전환 직후의 자동 안내를 건너뛸지 판단할 때 사용.
  const wasJustActivated = useCallback((withinMs = 1500) => Date.now() - activatedAtRef.current < withinMs, [])

  // 음성 안내를 끄고, 재생 중인 음성과 화면 문구도 지운다.
  const deactivate = useCallback(() => {
    enabledRef.current = false
    setEnabled(false)
    setCaption('')
    stop()
  }, [stop, setEnabled])

  // "음성 안내 켜기/끄기" 버튼
  const toggle = useCallback(() => {
    if (enabledRef.current) {
      deactivate()
    } else {
      enabledRef.current = true
      setEnabled(true)
      speak(guideRef.current.guide)
    }
  }, [deactivate, speak, setEnabled])

  // "다시 듣기" 버튼: 현재 화면의 안내를 다시 읽는다.
  const replay = useCallback(() => speak(guideRef.current.guide, true), [speak])

  // "도움말" 버튼: 현재 화면의 사용 방법을 읽는다.
  const speakHelp = useCallback(() => speak(guideRef.current.help, true), [speak])

  // 화면이 자신의 안내 문구를 등록한다.
  const registerGuide = useCallback((guide: string, help: string) => {
    guideRef.current = { guide, help }
  }, [])

  const isEnabled = useCallback(() => enabledRef.current, [])

  return {
    supported,
    enabled,
    caption,
    speak,
    activate,
    deactivate,
    toggle,
    replay,
    speakHelp,
    registerGuide,
    isEnabled,
    wasJustActivated
  }
}

export type VoiceGuide = ReturnType<typeof useVoiceGuide>
