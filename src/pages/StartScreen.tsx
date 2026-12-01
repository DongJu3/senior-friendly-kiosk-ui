import React, { useState } from 'react'
import { useOrder, OrderMode } from '../context/OrderContext'
import { useVoice } from '../context/VoiceContext'
import './StartScreen.css'

interface StartScreenProps {
  onStart: () => void
}

export const StartScreen: React.FC<StartScreenProps> = ({ onStart }) => {
  const { orderMode, setOrderMode } = useOrder()
  const { activate, deactivate } = useVoice()
  const [showTextSizeOptions, setShowTextSizeOptions] = useState(false)

  const handleSelectOrderMode = (mode: OrderMode) => {
    // 모드를 고르면 그 모드의 기본 설정(글자 크기, 음성 등)이 한꺼번에 적용된다.
    setOrderMode(mode)
    // 버튼을 누르는 이 순간에 음성 안내를 켠다. (브라우저는 사용자 클릭 뒤에만 소리를 허용)
    if (mode === 'easy') {
      activate('큰 글씨 화면으로 변경되었습니다. 지금부터 음성으로 주문을 안내해 드리겠습니다.')
    } else {
      deactivate()
    }
    setTimeout(() => {
      onStart()
    }, 300)
  }

  const handleStart = () => {
    if (!showTextSizeOptions) {
      setShowTextSizeOptions(true)
    }
  }

  return (
    <div className="start-screen" onClick={showTextSizeOptions ? undefined : handleStart}>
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

        <div className="start-logo">
          <p>EASY</p>
          <p>BURGER</p>
        </div>

        <div className="start-instruction-box">
          <p className="start-instruction-main">화면을 터치해 주세요</p>
          <p className="start-instruction-sub">터치하면 주문을 시작합니다</p>
        </div>

        {showTextSizeOptions && (
          <div className="start-textsize-options">
            <div className="textsize-title">글씨 크기를 선택해주세요</div>
            <button
              className={`textsize-btn ${orderMode === 'normal' ? 'active' : ''}`}
              onClick={() => handleSelectOrderMode('normal')}
            >
              일반 화면
            </button>
            <button
              className={`textsize-btn ${orderMode === 'easy' ? 'active' : ''}`}
              onClick={() => handleSelectOrderMode('easy')}
            >
              중장년·노년층
              <br />
              큰 글씨 화면
            </button>
          </div>
        )}

        {!showTextSizeOptions && (
          <div className="start-footer-text">
            <p>큰 글씨 화면도 준비되어 있어요.</p>
            <p>화면을 누르면 글씨 크기를 고를 수 있어요.</p>
          </div>
        )}
      </div>
    </div>
  )
}
