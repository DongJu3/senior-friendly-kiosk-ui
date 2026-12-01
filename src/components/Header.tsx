import React from 'react'
import { useOrder } from '../context/OrderContext'
import { useVoice } from '../context/VoiceContext'
import { VoiceControls } from './VoiceControls'
import './Header.css'

interface HeaderProps {
  showHelp?: boolean
}

export const Header: React.FC<HeaderProps> = ({ showHelp = false }) => {
  const { orderMode } = useOrder()
  const { speakHelp } = useVoice()
  // 음성 버튼·도움말 음성은 쉬운 주문(기존 큰 글씨 모드)에서만 제공한다. (글자 크기와는 별개)
  const isEasy = orderMode === 'easy'

  return (
    <header className="header">
      <div className="header-content">
        <h1 className="logo">EASY BURGER</h1>
        {/* 음성 안내 버튼은 쉬운 주문(중장년·노년층) 모드에서만 보인다 */}
        {isEasy && <VoiceControls />}
        {showHelp && (
          <button
            className="help-button"
            title="도움말"
            onClick={isEasy ? speakHelp : undefined}
          >
            ? 도움말
          </button>
        )}
      </div>
    </header>
  )
}
