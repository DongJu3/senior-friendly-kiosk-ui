import React from 'react'
import { Header } from '../components/Header'
import { Button } from '../components/Button'
import { useOrder } from '../context/OrderContext'
import { useScreenGuide } from '../hooks/useScreenGuide'
import './OrderTypeSelect.css'

interface OrderTypeSelectProps {
  onSelectType: (type: 'dinein' | 'takeout') => void
  onBack: () => void
}

export const OrderTypeSelect: React.FC<OrderTypeSelectProps> = ({
  onSelectType,
  onBack
}) => {
  const { orderMode, orderType, textSize, voiceEnabled } = useOrder()

  // 화면이 열릴 때 한 번 안내한다. 단, 시작 화면에서 쉬운 주문을 막 선택했다면 그 첫 안내가
  // 같은 질문("매장에서 드실지, 포장하실지")까지 포함하므로 건너뛴다(skipAfterFirstGuide).
  useScreenGuide(
    '매장에서 드실지, 포장하실지 선택해 주세요.',
    '매장에서 드시려면 매장에서 먹기, 가져가시려면 포장하기 버튼을 눌러 주세요. 주문 방법을 바꾸려면 아래의 주문 방법 다시 고르기 버튼을 누르세요.',
    { skipAfterFirstGuide: true }
  )

  // 지금 적용 중인 주문 방법(실제 상태 그대로 표시: 큰 글씨·음성 안내가 켜져 있을 때만 그 표시를 보여 줌)
  const modeLabel = orderMode === 'easy' ? '쉬운 주문' : '일반 주문'
  const typeLabel = orderType === 'takeout' ? '포장하기' : '매장에서 먹기'

  const card = (type: 'dinein' | 'takeout', icon: string, title: string, description: string) => {
    const selected = orderType === type
    return (
      <button
        className={`order-type-card ${type === 'dinein' ? 'dine-in' : 'takeout'} ${selected ? 'selected' : ''}`}
        onClick={() => onSelectType(type)}
        aria-pressed={selected}
      >
        {selected && <span className="card-check">✓ 선택됨</span>}
        <span className="card-icon" aria-hidden="true">{icon}</span>
        <span className="card-title">{title}</span>
        <span className="card-description">{description}</span>
      </button>
    )
  }

  return (
    <div className="order-type-container">
      <Header showHelp />

      <div className="order-type-breadcrumb">
        <span className="breadcrumb-step">주문 시작</span>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-step active">이용 방법 선택</span>
      </div>

      {/* 지금 적용된 주문 방법 */}
      <div className="order-type-mode" role="status">
        <span className="order-type-mode-label">
          지금은 <strong className="order-type-mode-name">{modeLabel}</strong>이에요
        </span>
        {textSize === 'large' && <span className="order-type-mode-chip"><span aria-hidden="true">🔎</span> 큰 글씨</span>}
        {voiceEnabled && <span className="order-type-mode-chip"><span aria-hidden="true">🔊</span> 음성 안내</span>}
      </div>

      <div className="order-type-content">
        <h2 className="order-type-title">어디에서 드시겠어요?</h2>
        <p className="order-type-subtitle">
          {orderType === null ? (
            '아래에서 하나를 누르면 바로 메뉴 화면으로 넘어가요.'
          ) : (
            <>
              지금 선택: <strong>{typeLabel}</strong>
              <br />
              그대로 가려면 같은 버튼을, 바꾸려면 다른 버튼을 눌러 주세요.
            </>
          )}
        </p>

        <div className="order-type-cards">
          {card('dinein', '🍽️', '매장에서 먹기', '매장 안에서 편하게 드세요')}
          {card('takeout', '🛍️', '포장하기', '가지고 가실 수 있게 포장해 드려요')}
        </div>
      </div>

      <div className="order-type-footer">
        <Button variant="secondary" onClick={onBack}>
          주문 방법 다시 고르기
        </Button>
      </div>
    </div>
  )
}
