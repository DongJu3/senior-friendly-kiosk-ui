import React from 'react'
import { Header } from '../components/Header'
import { Button } from '../components/Button'
import { StepIndicator } from '../components/StepIndicator'
import { OrderInfoBar } from '../components/OrderInfoBar'
import { useOrder } from '../context/OrderContext'
import { useScreenGuide } from '../hooks/useScreenGuide'
import { useJustOpened } from '../hooks/useClickGuard'
import './OrderCompleteScreen.css'

interface OrderCompleteScreenProps {
  onReset: () => void
}

export const OrderCompleteScreen: React.FC<OrderCompleteScreenProps> = ({
  onReset
}) => {
  const { orderNumber } = useOrder()
  // 직전 화면의 "주문 완료"를 빠르게 두 번 눌렀을 때 두 번째 클릭이 "처음으로 돌아가기"에 닿지 않도록 보호
  const isJustOpened = useJustOpened()

  useScreenGuide(
    `주문이 완료되었습니다. 주문 번호는 ${orderNumber}번입니다. 이용해 주셔서 감사합니다.`,
    '화면의 주문번호를 확인하시고, 번호를 부르면 음식을 받아 가세요. 처음으로 돌아가기 버튼을 누르면 처음 화면으로 갑니다.'
  )

  return (
    <div className="order-complete-screen">
      <Header showHelp />
      <StepIndicator current={4} />
      <OrderInfoBar />

      <div className="complete-content">
        <div className="complete-icon">✓</div>

        <h2 className="complete-title">주문이 완료되었습니다</h2>

        <div className="complete-order-number-section">
          <div className="complete-order-number-label">주문번호</div>
          <div className="complete-order-number">{orderNumber}</div>
        </div>

        <div className="complete-message">
          <p>화면의 주문번호를 확인해주세요.</p>
          <p>준비가 되면 번호를 불러드립니다.</p>
        </div>
      </div>

      <div className="complete-footer">
        <Button variant="primary" onClick={() => { if (!isJustOpened()) onReset() }}>
          처음으로 돌아가기
        </Button>
      </div>
    </div>
  )
}
