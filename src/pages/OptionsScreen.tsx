import React, { useState } from 'react'
import { MenuImage } from '../components/MenuImage'
import { Header } from '../components/Header'
import { Button } from '../components/Button'
import { Toast } from '../components/Toast'
import { StepIndicator } from '../components/StepIndicator'
import { OrderInfoBar } from '../components/OrderInfoBar'
import { useOrder } from '../context/OrderContext'
import { drinkOptions, sideOptions } from '../data/menuData'
import './OptionsScreen.css'

interface OptionsScreenProps {
  onNext: () => void
  onBack: () => void
  onAddMore?: () => void
}

export const OptionsScreen: React.FC<OptionsScreenProps> = ({ onNext, onBack }) => {
  const {
    selectedMenuItem,
    selectedMenuItems,
    addToCart,
    updateCartItem,
    editingCartIndex,
    setEditingCartIndex,
    setSelectedMenuItem,
    setSelectedMenuItems,
    cart
  } = useOrder()

  const isEditMode = editingCartIndex !== null
  const editingItem = editingCartIndex !== null ? cart[editingCartIndex] : undefined
  const initialDrink = editingItem?.selectedDrink || 'drink-cola'
  const initialSide = editingItem?.selectedSide || 'side-fries'

  const [selectedDrink, setSelectedDrink] = useState<string>(initialDrink)
  const [selectedSide, setSelectedSide] = useState<string>(initialSide)
  const [showToast, setShowToast] = useState(false)

  if (!selectedMenuItem) {
    return <div>메뉴를 선택하지 않았습니다</div>
  }

  // 여러 세트를 골랐을 때 지금 몇 번째 세트인지
  const setIndex = selectedMenuItems.findIndex(m => m.id === selectedMenuItem.id)
  const showSetCount = !isEditMode && selectedMenuItems.length > 1 && setIndex >= 0

  const handleBackClick = () => {
    if (isEditMode) {
      // 수정 취소: 바꾸지 않고 주문 확인 화면으로 돌아감
      setEditingCartIndex(null)
      setSelectedMenuItem(null)
      onNext()
      return
    }
    setSelectedMenuItem(null)
    setSelectedMenuItems([])
    onBack()
  }

  const handleNext = () => {
    if (isEditMode && editingCartIndex !== null) {
      updateCartItem(editingCartIndex, {
        menuItem: selectedMenuItem,
        selectedDrink,
        selectedSide,
        quantity: cart[editingCartIndex].quantity
      })
      setShowToast(true)
      setTimeout(() => {
        setSelectedMenuItem(null)
        onNext()
      }, 1000)
      return
    }

    addToCart({
      menuItem: selectedMenuItem,
      selectedDrink,
      selectedSide,
      quantity: 1
    })
    setShowToast(true)

    const remainingMenus = selectedMenuItems.filter((_, i) => i > setIndex)

    setTimeout(() => {
      if (remainingMenus.length > 0) {
        // 다음 세트의 옵션을 이어서 고름
        setSelectedMenuItem(remainingMenus[0])
        setSelectedDrink('drink-cola')
        setSelectedSide('side-fries')
      } else {
        // 다 골랐으면 주문 내용 확인 화면으로
        setSelectedMenuItem(null)
        setSelectedMenuItems([])
        onNext()
      }
    }, 1000)
  }

  const selectedDrinkObj = drinkOptions.find(d => d.id === selectedDrink)
  const selectedSideObj = sideOptions.find(s => s.id === selectedSide)
  const totalPrice = selectedMenuItem.price + (selectedSideObj?.price || 0)

  const priceText = (price: number) => (price > 0 ? `+${price.toLocaleString()}원` : '추가 금액 없음')

  const isLastSet = !isEditMode && setIndex === selectedMenuItems.length - 1
  const nextLabel = isEditMode ? '수정 완료' : isLastSet ? '담고 주문 확인' : '담고 다음 세트'

  return (
    <div className="options-screen">
      <Header showHelp />
      <StepIndicator current={2} />
      <OrderInfoBar />

      <div className="options-content">
        <h2 className="options-title">
          {selectedMenuItem.name} 옵션을 {isEditMode ? '바꿔주세요' : '선택해주세요'}
        </h2>
        <p className="options-subtitle">
          음료와 사이드를 하나씩 선택해주세요.
          {showSetCount && ` (세트 ${setIndex + 1} / ${selectedMenuItems.length})`}
        </p>

        <div className="selected-menu-box">
          <div className="selected-menu-image"><MenuImage name={selectedMenuItem.name} /></div>
          <div className="selected-menu-info">
            <div className="selected-menu-name">{selectedMenuItem.name}</div>
            <div className="selected-menu-price">기본 {selectedMenuItem.price.toLocaleString()}원</div>
          </div>
        </div>

        <div className="options-section">
          <h3 className="options-section-title">1. 음료를 선택해주세요</h3>
          <div className="options-grid">
            {drinkOptions.map(drink => {
              const isSelected = selectedDrink === drink.id
              return (
                <button
                  key={drink.id}
                  className={`option-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedDrink(drink.id)}
                >
                  {isSelected && <div className="option-card-check">✓</div>}
                  <div className="option-card-label">{drink.name}</div>
                  <div className="option-card-info">
                    {isSelected ? `✓ 선택됨 · ${priceText(drink.price)}` : priceText(drink.price)}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <div className="options-section">
          <h3 className="options-section-title">2. 사이드를 선택해주세요</h3>
          <div className="options-grid">
            {sideOptions.map(side => {
              const isSelected = selectedSide === side.id
              return (
                <button
                  key={side.id}
                  className={`option-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedSide(side.id)}
                >
                  {isSelected && <div className="option-card-check">✓</div>}
                  <div className="option-card-label">{side.name}</div>
                  <div className="option-card-info">
                    {isSelected ? `✓ 선택됨 · ${priceText(side.price)}` : priceText(side.price)}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <div className="current-selection-box">
          <div className="current-selection-title">현재 선택</div>
          <div className="current-selection-row">
            <span>메뉴</span>
            <span>{selectedMenuItem.name}</span>
          </div>
          <div className="current-selection-row">
            <span>옵션</span>
            <span>{selectedDrinkObj?.name} · {selectedSideObj?.name}</span>
          </div>
          <div className="current-selection-row">
            <span>현재 금액</span>
            <span className="current-price">{totalPrice.toLocaleString()}원</span>
          </div>
        </div>
      </div>

      <div className="options-footer">
        <Button variant="secondary" onClick={handleBackClick}>
          {isEditMode ? '수정 취소' : '이전'}
        </Button>
        <Button variant="primary" onClick={handleNext}>
          {nextLabel}
        </Button>
      </div>

      <Toast
        message={isEditMode ? '메뉴가 수정되었습니다' : '메뉴가 장바구니에 추가되었습니다'}
        visible={showToast}
      />
    </div>
  )
}
