import { useState, useEffect } from 'react'
import { OrderProvider, useOrder } from './context/OrderContext'
import { VoiceProvider } from './context/VoiceContext'
import { VoiceCaption } from './components/VoiceControls'
import { StartScreen } from './pages/StartScreen'
import { OrderTypeSelect } from './pages/OrderTypeSelect'
import { MenuScreen } from './pages/MenuScreen'
import { OptionsScreen } from './pages/OptionsScreen'
import { CartReviewScreen } from './pages/CartReviewScreen'
import { OrderConfirmScreen } from './pages/OrderConfirmScreen'
import { OrderCompleteScreen } from './pages/OrderCompleteScreen'

type ScreenType = 'start' | 'typeselect' | 'menu' | 'options' | 'cartreview' | 'confirm' | 'complete'

function AppContent() {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('start')
  // 이용 방법 화면에서 "주문 방법 다시 고르기"로 시작 화면에 돌아왔는지 (true 면 터치 안내 없이 바로 주문 방법 선택을 보여 줌)
  const [startModeOpen, setStartModeOpen] = useState(false)
  const [scale, setScale] = useState(1)
  const { setOrderType, resetOrder, textSize, completeOrder } = useOrder()

  useEffect(() => {
    const calculateScale = () => {
      const viewportWidth = window.innerWidth
      const viewportHeight = window.innerHeight

      const scaleX = viewportWidth / 1080
      const scaleY = viewportHeight / 1920

      const newScale = Math.min(scaleX, scaleY)
      setScale(newScale)
    }

    calculateScale()
    window.addEventListener('resize', calculateScale)
    return () => window.removeEventListener('resize', calculateScale)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-text-size', textSize)
  }, [textSize])

  const handleStartClick = () => {
    setStartModeOpen(false)
    setCurrentScreen('typeselect')
  }

  const handleSelectType = (type: 'dinein' | 'takeout') => {
    setOrderType(type)
    setCurrentScreen('menu')
  }

  const handleMenuNext = () => {
    setCurrentScreen('options')
  }

  const handleMenuBack = () => {
    setCurrentScreen('typeselect')
  }

  const handleCartReview = () => {
    setCurrentScreen('cartreview')
  }

  const handleCartReviewBack = () => {
    setCurrentScreen('menu')
  }

  const handleCartReviewNext = () => {
    completeOrder()
    setCurrentScreen('complete')
  }

  const handleEditItem = () => {
    setCurrentScreen('options')
  }

  const handleOptionsNext = () => {
    // 옵션 선택(또는 수정)이 끝나면 주문 확인(장바구니) 화면으로 이동
    setCurrentScreen('cartreview')
  }

  const handleOptionsBack = () => {
    setCurrentScreen('menu')
  }

  const handleAddMore = () => {
    setCurrentScreen('menu')
  }

  const handleConfirmNext = () => {
    setCurrentScreen('complete')
  }

  const handleConfirmBack = () => {
    setCurrentScreen('options')
  }

  const handleCompleteReset = () => {
    resetOrder()
    setStartModeOpen(false)
    setCurrentScreen('start')
  }

  // 이용 방법 화면의 "주문 방법 다시 고르기": 주문 방법만 다시 고르게 하고,
  // 이미 담은 메뉴·임시 선택·이용 방법은 지우지 않는다. (주문을 모두 끝냈을 때만 초기화)
  const handleBackToStart = () => {
    setStartModeOpen(true)
    setCurrentScreen('start')
  }

  return (
    <div className="app-wrapper" data-text-size={textSize}>
      <div
        className="kiosk-viewport"
        style={{
          transform: `scale(${scale})`
        }}
      >
        <div className="kiosk-screen">
          <VoiceCaption />
          {currentScreen === 'start' && (
            <StartScreen onStart={handleStartClick} modeOptionsOpen={startModeOpen} />
          )}
          {currentScreen === 'typeselect' && (
            <OrderTypeSelect
              onSelectType={handleSelectType}
              onBack={handleBackToStart}
            />
          )}
          {currentScreen === 'menu' && (
            <MenuScreen
              onNext={handleMenuNext}
              onBack={handleMenuBack}
              onCartReview={handleCartReview}
            />
          )}
          {currentScreen === 'options' && (
            <OptionsScreen
              onNext={handleOptionsNext}
              onBack={handleOptionsBack}
              onAddMore={handleAddMore}
            />
          )}
          {currentScreen === 'cartreview' && (
            <CartReviewScreen
              onNext={handleCartReviewNext}
              onBack={handleCartReviewBack}
              onEditItem={handleEditItem}
            />
          )}
          {currentScreen === 'confirm' && (
            <OrderConfirmScreen
              onNext={handleConfirmNext}
              onBack={handleConfirmBack}
            />
          )}
          {currentScreen === 'complete' && (
            <OrderCompleteScreen
              onReset={handleCompleteReset}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <OrderProvider>
      <VoiceProvider>
        <AppContent />
      </VoiceProvider>
    </OrderProvider>
  )
}
