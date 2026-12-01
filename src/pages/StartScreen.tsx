import React, { useEffect, useRef, useState } from 'react'
import { useOrder, OrderMode } from '../context/OrderContext'
import { useVoice } from '../context/VoiceContext'
import './StartScreen.css'

interface StartScreenProps {
  onStart: () => void
  // true 이면 "화면을 터치해 주세요" 단계 없이 곧바로 주문 방법 선택을 보여 준다.
  // (이용 방법 화면에서 "주문 방법 다시 고르기"로 돌아온 경우)
  modeOptionsOpen?: boolean
}

// 쉬운 주문을 고르는 순간 읽어 주는 첫 안내. 이용 방법 질문까지 한 번에 말해서
// 다음 화면(이용 방법 선택)에서 안내가 겹쳐 재생되지 않게 한다.
const EASY_MODE_FIRST_MESSAGE =
  '쉬운 주문을 선택하셨습니다. 큰 글씨와 음성으로 안내해 드릴게요. 먼저 매장에서 드실지, 포장하실지 선택해 주세요.'

export const StartScreen: React.FC<StartScreenProps> = ({ onStart, modeOptionsOpen = false }) => {
  const { orderMode, setOrderMode } = useOrder()
  const { activate, deactivate } = useVoice()
  const [showModeOptions, setShowModeOptions] = useState(modeOptionsOpen)
  // 방금 누른 주문 방법 (화면이 넘어가는 0.3초 동안 "선택됨"을 보여 주기 위함)
  const [chosenMode, setChosenMode] = useState<OrderMode | null>(null)
  const isChoosingRef = useRef(false)
  const startTimerRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    return () => window.clearTimeout(startTimerRef.current)
  }, [])

  // "선택됨" 표시: 방금 누른 것, 또는 돌아온 경우에는 지금 적용 중인 주문 방법
  const markedMode: OrderMode | null = chosenMode ?? (modeOptionsOpen ? orderMode : null)

  const handleSelectOrderMode = (mode: OrderMode) => {
    if (isChoosingRef.current) return // 이미 고른 뒤 넘어가는 중이면 무시 (중복 클릭 방지)
    isChoosingRef.current = true
    setChosenMode(mode)

    // 주문 방법이 바뀔 때만 그 방법의 기본 설정(큰 글씨, 음성 등)을 적용하고 음성을 시작한다.
    // 이미 같은 방법이면(돌아와서 다시 고른 경우) 설정을 건드리지 않아 안내가 또 재생되지 않는다.
    if (mode !== orderMode) {
      setOrderMode(mode)
      // 버튼을 누르는 이 순간에 음성 안내를 켠다. (브라우저는 사용자 클릭 뒤에만 소리를 허용)
      if (mode === 'easy') {
        activate(EASY_MODE_FIRST_MESSAGE)
      } else {
        deactivate()
      }
    }
    startTimerRef.current = window.setTimeout(onStart, 300)
  }

  const handleStart = () => {
    if (!showModeOptions) {
      setShowModeOptions(true)
    }
  }

  return (
    <div className="start-screen" onClick={showModeOptions ? undefined : handleStart}>
      <div className="start-content">
        <div className="start-top">
          <h1 className="start-brand">EASY BURGER</h1>
        </div>

        <div className="start-middle">
          <p className="start-tagline">맛있는 한 끼,</p>
          <p className="start-tagline">여기서 시작해요.</p>

          <button className="start-cta-button">
            갓 만든 버거 · 간편한 주문
          </button>
        </div>

        {!showModeOptions && (
          <>
            <div className="start-logo">
              <p>EASY</p>
              <p>BURGER</p>
            </div>

            <div className="start-instruction-box">
              <p className="start-instruction-main">화면을 터치해 주세요</p>
              <p className="start-instruction-sub">터치하면 주문을 시작합니다</p>
            </div>

            <div className="start-footer-text">
              <p>쉬운 주문도 준비되어 있어요.</p>
              <p>화면을 누르면 주문 방법을 고를 수 있어요.</p>
            </div>
          </>
        )}

        {showModeOptions && (
          <div className="start-mode-panel" role="group" aria-label="주문 방법 선택">
            <div className="start-mode-title">어떻게 주문할까요?</div>

            <button
              className={`start-mode-card normal ${markedMode === 'normal' ? 'selected' : ''}`}
              onClick={() => handleSelectOrderMode('normal')}
              aria-pressed={markedMode === 'normal'}
            >
              <span className="start-mode-icon" aria-hidden="true">🍔</span>
              <span className="start-mode-text">
                <span className="start-mode-name">일반 주문</span>
                <span className="start-mode-desc">기본 화면으로 직접 보고 주문해요</span>
              </span>
              {markedMode === 'normal' && <span className="start-mode-check">✓ 선택됨</span>}
            </button>

            <button
              className={`start-mode-card easy ${markedMode === 'easy' ? 'selected' : ''}`}
              onClick={() => handleSelectOrderMode('easy')}
              aria-pressed={markedMode === 'easy'}
            >
              <span className="start-mode-icon" aria-hidden="true">🌟</span>
              <span className="start-mode-text">
                <span className="start-mode-name">
                  쉬운 주문
                  <span className="start-mode-badge">누구나 선택 가능</span>
                </span>
                <span className="start-mode-desc">글씨가 커지고, 말로도 안내해 드려요</span>
                <span className="start-mode-chips">
                  <span className="start-mode-chip"><span aria-hidden="true">🔎</span> 큰 글씨</span>
                  <span className="start-mode-chip"><span aria-hidden="true">🔊</span> 음성 안내</span>
                </span>
              </span>
              {markedMode === 'easy' && <span className="start-mode-check">✓ 선택됨</span>}
            </button>

            <p className="start-mode-note">
              쉬운 주문은 나이와 상관없이 누구나 고를 수 있어요.
              <br />
              편한 방법을 눌러 주세요.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
