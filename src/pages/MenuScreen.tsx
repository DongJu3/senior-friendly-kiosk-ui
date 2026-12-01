import React, { useState } from 'react'
import { MenuImage } from '../components/MenuImage'
import { Header } from '../components/Header'
import { Button } from '../components/Button'
import { Toast } from '../components/Toast'
import { StepIndicator } from '../components/StepIndicator'
import { OrderInfoBar } from '../components/OrderInfoBar'
import { useOrder } from '../context/OrderContext'
import { useVoice } from '../context/VoiceContext'
import { useScreenGuide } from '../hooks/useScreenGuide'
import { withObjectParticle } from '../utils/korean'
import { menuItems, getMenuItemsByCategory, isSetMenu, getCartQuantity, MenuItem } from '../data/menuData'
import './MenuScreen.css'

type CategoryType = 'recommended' | 'set' | 'burger' | 'side' | 'drink'

interface MenuScreenProps {
  onNext: () => void
  onBack: () => void
  onCartReview?: () => void
  key?: string
}

export const MenuScreen: React.FC<MenuScreenProps> = ({ onNext, onBack, onCartReview }) => {
  const {
    setSelectedMenuItems,
    setSelectedMenuItem,
    addToCart,
    cart,
    draftMenuIds,
    toggleDraftMenu,
    removeFromDraft
  } = useOrder()
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>('set')
  // 메뉴를 눌러도 바로 다음 화면으로 넘어가지 않고, 선택만 표시한다.
  // 선택 내용은 화면 안이 아니라 OrderContext 의 임시 선택(draft)에 있어서, 옵션 화면에 다녀와도 유지된다.
  const selectedMenuIds = new Set(draftMenuIds)
  const [showToast, setShowToast] = useState(false)
  const { speak } = useVoice()

  useScreenGuide(
    '원하시는 메뉴를 선택해 주세요. 화면 위쪽에서 음식 종류를 선택하실 수 있습니다.',
    '화면 위쪽에서 음식 종류를 누르고, 원하는 메뉴를 눌러 선택하세요. 다 고르셨으면 아래의 선택 완료 버튼을 눌러 주세요.'
  )

  const categoryLabels: Record<CategoryType, string> = {
    recommended: '추천',
    set: '세트',
    burger: '버거',
    side: '사이드',
    drink: '음료'
  }

  const categoryList: CategoryType[] = ['recommended', 'set', 'burger', 'side', 'drink']
  const currentMenuItems = getMenuItemsByCategory(selectedCategory)

  const handleSelectMenu = (menu: MenuItem) => {
    // 음성 안내가 켜져 있을 때만 소리가 난다 (꺼져 있으면 speak가 아무것도 하지 않음)
    speak(
      selectedMenuIds.has(menu.id)
        ? `${withObjectParticle(menu.name)} 선택 취소하셨습니다.`
        : `${withObjectParticle(menu.name)} 선택하셨습니다.`
    )
    toggleDraftMenu(menu.id) // 선택/해제 (해제하면 그 메뉴의 임시 옵션도 함께 지워짐)
  }

  const handleNext = () => {
    if (selectedMenuIds.size === 0) {
      // 새로 고른 메뉴가 없으면 담아둔 주문 내용 확인으로
      if (cart.length > 0) onCartReview?.()
      return
    }

    const selectedMenus = menuItems.filter(m => selectedMenuIds.has(m.id))
    const setMenus = selectedMenus.filter(isSetMenu)
    const singleMenus = selectedMenus.filter(m => !isSetMenu(m))

    // 단품(버거·사이드·음료)은 고를 옵션이 없으므로 바로 담는다.
    singleMenus.forEach(menu => {
      addToCart({ menuItem: menu, selectedDrink: '', selectedSide: '', quantity: 1 })
    })
    // 장바구니에 담은 단품은 임시 선택에서 뺀다. (옵션 화면에서 이전으로 돌아와 다시 진행해도 중복으로 담기지 않음)
    // 아직 담지 않은 세트는 임시 선택에 그대로 남는다.
    removeFromDraft(singleMenus.map(m => m.id))

    if (setMenus.length > 0) {
      // 세트는 음료·사이드를 고르러 옵션 화면으로
      setSelectedMenuItems(setMenus)
      setSelectedMenuItem(setMenus[0])
      onNext()
    } else {
      onCartReview?.()
    }
  }

  const nextLabel =
    selectedMenuIds.size > 0
      ? `선택 완료 (${selectedMenuIds.size}개)`
      : cart.length > 0
        ? `담은 메뉴 확인 (${getCartQuantity(cart)}개)`
        : '메뉴를 골라주세요'

  return (
    <div className="menu-screen">
      <Header showHelp />
      <StepIndicator current={1} />
      <OrderInfoBar />

      <div className="menu-content">
        <h2 className="menu-title">메뉴를 선택해주세요</h2>
        <p className="menu-subtitle">원하는 종류를 먼저 누른 뒤, 메뉴를 선택해주세요.</p>

        <div className="menu-categories">
          {categoryList.map(category => (
            <button
              key={category}
              className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              {categoryLabels[category]}
            </button>
          ))}
        </div>

        <div className="menu-cards-grid">
          {currentMenuItems.map(menu => {
            const isSelected = selectedMenuIds.has(menu.id)
            return (
              <button
                key={menu.id}
                className={`menu-card ${isSelected ? 'selected' : ''}`}
                onClick={() => handleSelectMenu(menu)}
              >
                {isSelected && <div className="menu-card-check">✓</div>}
                <div className="menu-card-placeholder"><MenuImage name={menu.name} /></div>
                <div className="menu-card-name">{menu.name}</div>
                <div className="menu-card-price">{menu.price.toLocaleString()}원</div>
                <div className="menu-card-description">{menu.description}</div>
                {isSelected && <div className="menu-card-selected-label">✓ 선택됨</div>}
              </button>
            )
          })}
        </div>

        <p className="menu-tip">
          메뉴를 누르면 선택만 됩니다. 다 고른 뒤 아래 <strong>선택 완료</strong>를 눌러주세요.
        </p>
      </div>

      <div className="menu-footer">
        <Button variant="secondary" onClick={onBack}>
          이전
        </Button>
        <Button variant="primary" onClick={handleNext} disabled={selectedMenuIds.size === 0 && cart.length === 0}>
          {nextLabel}
        </Button>
      </div>

      <Toast
        message="메뉴가 장바구니에 추가되었습니다"
        visible={showToast}
        onClose={() => setShowToast(false)}
      />
    </div>
  )
}
