import React from 'react'
import { MenuImage } from '../components/MenuImage'
import { Header } from '../components/Header'
import { Button } from '../components/Button'
import { StepIndicator } from '../components/StepIndicator'
import { OrderInfoBar } from '../components/OrderInfoBar'
import { useOrder } from '../context/OrderContext'
import { drinkOptions, sideOptions, isSetMenu } from '../data/menuData'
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
    removeFromCartByIndex
  } = useOrder()

  const getDrinkName = (drinkId: string) => drinkOptions.find(d => d.id === drinkId)?.name || ''
  const getSideName = (sideId: string) => sideOptions.find(s => s.id === sideId)?.name || ''
  const getItemPrice = (index: number) => {
    const item = cart[index]
    const sidePrice = sideOptions.find(s => s.id === item.selectedSide)?.price || 0
    return (item.menuItem.price + sidePrice) * item.quantity
  }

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
                  <div className="cart-item-info">
                    수량 {item.quantity}개 · {getItemPrice(index).toLocaleString()}원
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
                    <button className="cart-item-remove-btn" onClick={() => removeFromCartByIndex(index)}>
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
        <Button variant="primary" onClick={onNext} disabled={cart.length === 0}>
          주문 완료
        </Button>
      </div>
    </div>
  )
}
