import React from 'react'
import { useVoice } from '../context/VoiceContext'
import './VoiceControls.css'

// 중장년·노년층 모드에서만 헤더에 나타나는 "음성 안내 켜기/끄기", "다시 듣기" 버튼
export const VoiceControls: React.FC = () => {
  const { enabled, toggle, replay } = useVoice()

  return (
    <div className="voice-controls">
      <button
        className={`voice-btn ${enabled ? 'on' : 'off'}`}
        onClick={toggle}
        aria-pressed={enabled}
      >
        <span aria-hidden="true">{enabled ? '🔊' : '🔇'}</span>
        음성 안내 {enabled ? '켜짐' : '꺼짐'}
      </button>
      <button className="voice-btn replay" onClick={replay}>
        <span aria-hidden="true">🔁</span>
        다시 듣기
      </button>
    </div>
  )
}

// 소리를 낼 수 없는 환경(미지원 브라우저, 한국어 음성 없음)에서 안내 문구를 글자로 보여 준다.
export const VoiceCaption: React.FC = () => {
  const { caption } = useVoice()
  if (!caption) return null
  return (
    <div className="voice-caption" role="status">
      {caption}
    </div>
  )
}
