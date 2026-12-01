import React, { useRef, useEffect } from 'react'
import { MenuImage } from '../components/MenuImage'
import { Header } from '../components/Header'
import { Button } from '../components/Button'
import { StepIndicator } from '../components/StepIndicator'
import { OrderInfoBar } from '../components/OrderInfoBar'
import { useOrder, MIN_CART_QUANTITY, MAX_CART_QUANTITY } from '../context/OrderContext'
import { useVoice } from '../context/VoiceContext'
import { useScreenGuide } from '../hooks/useScreenGuide'
import { useJustOpened, useRepeatGuard } from '../hooks/useClickGuard'
import { drinkOptions, sideOptions, isSetMenu, getLineTotal, getCartQuantity } from '../data/menuData'
import './CartReviewScreen.css'

interface CartReviewScreenProps {
  onNext: () => void
  onBack: () => void
  onEditItem?: (index: number) => void
}

export const CartReviewScreen: React.FC<CartReviewScreenProps> = ({
  onNext,
  onBack,
  onEditItem
}) => {
  const {
    cart,
    totalPrice,
    setEditingCartIndex,
    setSelectedMenuItem,
    setSelectedMenuItems,
    removeFromCartByIndex,
    changeCartQuantity
  } = useOrder()
  const { speak } = useVoice()

  // 화면이 열릴 때 한 번만 읽는다. 금액은 그 시점의 실제 총 주문 금액이다.
  useScreenGuide(
    `선택하신 메뉴와 옵션을 확인해 주세요. 총 주문 금액은 ${totalPrice.toLocaleString()}원입니다. 주문 내용이 맞으면 주문 완료 버튼을 눌러주세요.`,
    '메뉴와 옵션이 맞는지 확인하세요. 개수를 바꾸려면 플러스, 마이너스 버튼을 누르세요. 옵션을 바꾸려면 옵션 수정, 빼려면 빼기 버튼을 누르세요. 맞으면 주문 완료 버튼을 눌러 주세요.'
  )

  // 수량 변경 음성 안내: 버튼을 연타하면 매번 읽지 않고, 마지막 클릭 0.4초 뒤에 "최종 결과"를 한 번만 읽는다.
  // (그 시점의 최신 장바구니를 읽도록 ref 에 최신 값을 보관한다. 음성이 꺼져 있으면 speak 가 아무것도 하지 않음)
  const latestRef = useRef({ cart, totalPrice })
  useEffect(() => {
    latestRef.current = { cart, totalPrice }
  })
  const speakTimerRef = useRef<number | undefined>(undefined)
  useEffect(() => {
    return () => window.clearTimeout(speakTimerRef.current)
  }, [])

  const announceQuantity = (index: number) => {
    window.clearTimeout(speakTimerRef.current)
    speakTimerRef.current = window.setTimeout(() => {
      const { cart: latestCart, totalPrice: latestTotal } = latestRef.current
      const item = latestCart[index]
      if (!item) return
      const limit = item.quantity >= MAX_CART_QUANTITY ? ' 최대 수량입니다.' : ''
      speak(
        `${item.menuItem.name} ${item.quantity}개입니다. 이 메뉴 금액은 ${getLineTotal(item).toLocaleString()}원, ` +
          `전체 ${getCartQuantity(latestCart)}개, 총 주문 금액은 ${latestTotal.toLocaleString()}원입니다.${limit}`
      )
    }, 400)
  }

  // 수량 버튼은 연타해도 모두 반영되어야 하므로 클릭 보호를 적용하지 않는다. (함수형 업데이트로 정확히 계산)
  const handleQuantity = (index: number, delta: number) => {
    changeCartQuantity(index, delta)
    announceQuantity(index)
  }

  // 연속 클릭 보호
  // - 화면이 열린 직후(0.7초)의 클릭은 "주문 완료"로 이어지지 않게 무시 (이전 화면 버튼 더블클릭 대비)
  // - "주문 완료"는 한 번만 처리
  // - "빼기"는 0.5초 안에 또 눌려도 무시 (지워진 자리로 올라온 다른 메뉴가 같이 지워지는 것 방지)
  const isJustOpened = useJustOpened()
  const isCompletingRef = useRef(false)
  const isRepeatedRemove = useRepeatGuard()

  const handleComplete = () => {
    if (isJustOpened() || isCompletingRef.current) return
    isCompletingRef.current = true
    onNext()
  }

  const handleRemove = (index: number) => {
    if (isRepeatedRemove()) return
    window.clearTimeout(speakTimerRef.current) // 항목이 지워지면 줄 번호가 밀리므로 대기 중인 수량 안내는 취소
    removeFromCartByIndex(index)
  }

  const getDrinkName = (drinkId: string) => drinkOptions.find(d => d.id === drinkId)?.name || ''
  const getSideName = (sideId: string) => sideOptions.find(s => s.id === sideId)?.name || ''

  const handleEdit = (index: number) => {
    // 수정할 세트를 옵션 화면에 넘겨준다
    setEditingCartIndex(index)
    setSelectedMenuItem(cart[index].menuItem)
    setSelectedMenuItems([cart[index].menuItem])
    onEditItem?.(index)
  }

  return (
    <div className="cart-review-screen">
      <Header showHelp />
      <StepIndicator current={3} />
      <OrderInfoBar />

      <div className="cart-content">
        <h2 className="cart-title">주문 내용을 확인해주세요</h2>
        <p className="cart-subtitle">메뉴와 옵션이 맞는지 확인한 뒤 주문 완료를 눌러주세요.</p>

        {cart.length === 0 && (
          <div className="cart-empty">담은 메뉴가 없습니다. 아래 버튼을 눌러 메뉴를 골라주세요.</div>
        )}

        <div className="cart-items-list">
          {cart.map((item, index) => {
            const hasOptions = isSetMenu(item.menuItem)
            return (
              <div key={index} className="cart-item-card">
                <div className="cart-item-image"><MenuImage name={item.menuItem.name} /></div>
                <div className="cart-item-details">
                  <div className="cart-item-name">{item.menuItem.name}</div>
                  {/* 수량·금액 줄: 왼쪽에 "수량 N개 · 금액", 오른쪽에 수량 조절 [−] N개 [+] */}
                  <div className="cart-item-summary">
                    <div className="cart-item-info">
                      수량 {item.quantity}개 · {getLineTotal(item).toLocaleString()}원
                    </div>
                    <div className="cart-qty-controls">
                      <button
                        className="cart-qty-btn"
                        onClick={() => handleQuantity(index, -1)}
                        disabled={item.quantity <= MIN_CART_QUANTITY}
                        aria-label={`${item.menuItem.name} 수량 줄이기`}
                      >
                        −
                      </button>
                      <span className="cart-qty-value" role="status">
                        {item.quantity}
                        <small>개</small>
                      </span>
                      <button
                        className="cart-qty-btn"
                        onClick={() => handleQuantity(index, 1)}
                        disabled={item.quantity >= MAX_CART_QUANTITY}
                        aria-label={`${item.menuItem.name} 수량 늘리기`}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  {hasOptions && (
                    <>
                      <div className="cart-item-divider"></div>
                      <div className="cart-item-row">
                        <span>음료</span>
                        <span>{getDrinkName(item.selectedDrink)}</span>
                      </div>
                      <div className="cart-item-row">
                        <span>사이드</span>
                        <span>{getSideName(item.selectedSide)}</span>
                      </div>
                    </>
                  )}
                  <div className="cart-item-buttons">
                    {hasOptions && (
                      <button className="cart-item-edit-btn" onClick={() => handleEdit(index)}>
                        옵션 수정
                      </button>
                    )}
                    <button className="cart-item-remove-btn" onClick={() => handleRemove(index)}>
                      빼기
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="cart-total-box">
          <div className="cart-total-label">총 금액</div>
          <div className="cart-total-price">{totalPrice.toLocaleString()}원</div>
        </div>
      </div>

      <div className="cart-footer">
        <Button variant="secondary" onClick={onBack}>
          메뉴 더 담기
        </Button>
        <Button variant="primary" onClick={handleComplete} disabled={cart.length === 0}>
          주문 완료
        </Button>
      </div>
    </div>
  )
}
