import React from 'react'
import { useOrder } from '../context/OrderContext'
import { getCartQuantity } from '../data/menuData'
import './OrderInfoBar.css'

interface OrderInfoBarProps {
  // 메뉴 화면처럼 글씨 크기를 바꿀 수 있게 할지 여부
  showTextSizeToggle?: boolean
}

export const OrderInfoBar: React.FC<OrderInfoBarProps> = ({ showTextSizeToggle = false }) => {
  const { orderType, textSize, setTextSize, cart, totalPrice } = useOrder()
  const orderTypeLabel = orderType === 'takeout' ? '포장하기' : '매장에서 먹기'

  return (
    <div className="order-info-bar">
      <div className="order-info-row">
        <span className="order-info-label">이용 방법</span>
        <span className="order-info-value">{orderTypeLabel}</span>
      </div>

      {cart.length > 0 && (
        <div className="order-info-row">
          <span className="order-info-label">담은 메뉴</span>
          <span className="order-info-value">
            {getCartQuantity(cart)}개 · {totalPrice.toLocaleString()}원
          </span>
        </div>
      )}

      {showTextSizeToggle && (
        <div className="text-size-toggle">
          <span className="text-size-toggle-label">글씨 크기</span>
          <div className="text-size-toggle-buttons">
            <button
              className={`text-size-option ${textSize === 'normal' ? 'active' : ''}`}
              onClick={() => setTextSize('normal')}
            >
              {textSize === 'normal' && '✓ '}보통 글씨
            </button>
            <button
              className={`text-size-option ${textSize === 'large' ? 'active' : ''}`}
              onClick={() => setTextSize('large')}
            >
              {textSize === 'large' && '✓ '}큰 글씨
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
