import React, { createContext, useContext, ReactNode } from 'react'
import { useOrder } from './OrderContext'
import { useVoiceGuide, VoiceGuide } from '../hooks/useVoiceGuide'

const VoiceContext = createContext<VoiceGuide | undefined>(undefined)

// 모든 화면이 같은 음성 안내(하나의 스피커)를 공유하도록 감싸 주는 Provider
// 켜짐 여부·속도는 OrderContext 의 접근성 설정을 그대로 사용한다. (글자 크기와는 무관)
export const VoiceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { voiceEnabled, voiceRate, setVoiceEnabled } = useOrder()
  const voice = useVoiceGuide({ enabled: voiceEnabled, rate: voiceRate, setEnabled: setVoiceEnabled })

  return <VoiceContext.Provider value={voice}>{children}</VoiceContext.Provider>
}

export const useVoice = (): VoiceGuide => {
  const context = useContext(VoiceContext)
  if (!context) {
    throw new Error('useVoice must be used within VoiceProvider')
  }
  return context
}
