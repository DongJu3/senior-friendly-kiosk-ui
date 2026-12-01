import React, { useState, useRef, useEffect } from 'react'
import { MenuImage } from '../components/MenuImage'
import { Header } from '../components/Header'
import { Button } from '../components/Button'
import { Toast } from '../components/Toast'
import { StepIndicator } from '../components/StepIndicator'
import { OrderInfoBar } from '../components/OrderInfoBar'
import { useOrder } from '../context/OrderContext'
import { useVoice } from '../context/VoiceContext'
import { useScreenGuide } from '../hooks/useScreenGuide'
import {
  menuItems,
  getMenuItemsByCategory,
  isSetMenu,
  getCartQuantity,
  getUnitPrice,
  getMenuKey,
  MenuItem,
  MenuCategory
} from '../data/menuData'
import './MenuScreen.css'

type CategoryType = MenuCategory

interface MenuScreenProps {
  onNext: () => void
  onBack: () => void
  onCartReview?: () => void
  key?: string
}

// 음성 안내용 메뉴 가격 문구: 세트는 옵션에 따라 금액이 달라질 수 있으므로 "기본 금액부터"라고 말한다.
const priceText = (menu: MenuItem) =>
  isSetMenu(menu) ? `${menu.price.toLocaleString()}원부터` : `${menu.price.toLocaleString()}원`

export const MenuScreen: React.FC<MenuScreenProps> = ({ onNext, onBack, onCartReview }) => {
  const {
    setSelectedMenuItems,
    setSelectedMenuItem,
    addToCart,
    cart,
    draftMenuIds,
    draftSetOptions,
    toggleDraftMenu,
    removeFromDraft,
    menuCategory,
    setMenuCategory
  } = useOrder()
  // 마지막으로 보던 카테고리는 OrderContext 에 있어서, 이전 화면에 다녀와도 그 탭이 그대로 열린다.
  const selectedCategory = menuCategory
  const setSelectedCategory = setMenuCategory
  // 메뉴를 눌러도 바로 다음 화면으로 넘어가지 않고, 선택만 표시한다.
  // 선택 내용은 화면 안이 아니라 OrderContext 의 임시 선택(draft)에 있어서, 옵션 화면에 다녀와도 유지된다.
  const selectedMenuIds = new Set(draftMenuIds)
  const [showToast, setShowToast] = useState(false)
  const { speak } = useVoice()

  useScreenGuide(
    '원하시는 메뉴를 선택해 주세요. 화면 위쪽에서 음식 종류를 선택하실 수 있습니다.',
    '화면 위쪽에서 음식 종류를 누르고, 원하는 메뉴를 눌러 선택하세요. 선택한 메뉴를 다시 누르면 취소됩니다. 다 고르셨으면 아래의 선택 완료 버튼을 눌러 주세요.'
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

  // ----- 지금 고른(아직 장바구니에 담지 않은) 메뉴 요약 -----
  const pickedMenus = draftMenuIds
    .map(id => menuItems.find(m => m.id === id))
    .filter((m): m is MenuItem => m !== undefined)
  // 금액: 단품은 정확한 금액. 세트는 옵션을 아직 고르지 않았으면 기본 금액("~부터"), 옵션을 이미 골랐다면 그 옵션으로 계산한 금액.
  const pickedTotal = pickedMenus.reduce((sum, m) => {
    const opt = isSetMenu(m) ? draftSetOptions[m.id] : undefined
    return sum + (opt ? getUnitPrice(m, opt.drink, opt.side) : getUnitPrice(m, '', ''))
  }, 0)
  const hasUnsettledSet = pickedMenus.some(m => isSetMenu(m) && !draftSetOptions[m.id])
  // 이름은 두 개까지만 보여 주고 나머지는 "외 N개"로 줄여, 줄바꿈으로 상자 높이가 변하지 않게 한다.
  const pickedNames =
    pickedMenus.length <= 2
      ? pickedMenus.map(m => m.name).join(' · ')
      : `${pickedMenus.slice(0, 2).map(m => m.name).join(' · ')} 외 ${pickedMenus.length - 2}개`

  // ----- 선택·해제 음성 안내 -----
  // 빠르게 여러 개를 누르면 매번 읽지 않고, 마지막 클릭 0.3초 뒤에 "마지막 결과"를 한 번만 읽는다. (음성이 쌓이지 않음)
  // 음성이 꺼져 있거나 일반 주문이면 speak 가 아무것도 하지 않는다.
  const pendingRef = useRef<{ menu: MenuItem; selecting: boolean; changes: number } | null>(null)
  const announceTimerRef = useRef<number | undefined>(undefined)
  const pickedCountRef = useRef(pickedMenus.length)
  useEffect(() => {
    pickedCountRef.current = pickedMenus.length
  })
  useEffect(() => {
    return () => window.clearTimeout(announceTimerRef.current)
  }, [])

  const flushAnnouncement = () => {
    const pending = pendingRef.current
    pendingRef.current = null
    if (!pending) return
    const { menu, selecting, changes } = pending
    let message = selecting
      ? `${menu.name}, ${priceText(menu)}. 선택하셨습니다.`
      : `${menu.name} 선택을 취소하셨습니다.`
    if (changes > 1) {
      const count = pickedCountRef.current
      message += count > 0 ? ` 지금까지 ${count}개 골랐습니다.` : ' 선택한 메뉴가 없습니다.'
    }
    speak(message)
  }

  const handleSelectMenu = (menu: MenuItem) => {
    // 추천 탭과 원래 탭에 중복으로 있는 같은 메뉴는 대표 id 하나로 취급한다.
    const key = getMenuKey(menu)
    const selecting = !selectedMenuIds.has(key)
    toggleDraftMenu(key) // 선택/해제 (해제하면 그 메뉴의 임시 옵션도 함께 지워짐)
    pendingRef.current = { menu, selecting, changes: (pendingRef.current?.changes ?? 0) + 1 }
    window.clearTimeout(announceTimerRef.current)
    announceTimerRef.current = window.setTimeout(flushAnnouncement, 300)
  }

  // "선택 완료"는 한 번만 처리한다. 같은 순간에 여러 번 호출되어도(같은 렌더링의 옛 값을 읽으므로)
  // 단품이 중복으로 담기지 않도록 잠그며, 화면이 바뀌면(컴포넌트가 새로 만들어지면) 잠금은 자동으로 풀린다.
  const isProceedingRef = useRef(false)

  const handleNext = () => {
    if (isProceedingRef.current) return
    window.clearTimeout(announceTimerRef.current) // 화면이 넘어가므로 대기 중인 선택 안내는 취소
    pendingRef.current = null

    if (selectedMenuIds.size === 0) {
      // 새로 고른 메뉴가 없으면 담아둔 주문 내용 확인으로
      if (cart.length > 0) {
        isProceedingRef.current = true
        onCartReview?.()
      }
      return
    }
    isProceedingRef.current = true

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
          {categoryList.map(category => {
            // 이 탭에서 고른 메뉴 개수 (다른 탭에 있는 선택도 한눈에 알 수 있게)
            const count = getMenuItemsByCategory(category).filter(m => selectedMenuIds.has(getMenuKey(m))).length
            return (
              <button
                key={category}
                className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {categoryLabels[category]}
                {count > 0 && <span className="category-count" aria-label={`${count}개 선택`}>{count}</span>}
              </button>
            )
          })}
        </div>

        <div className="menu-cards-grid">
          {currentMenuItems.map(menu => {
            const isSelected = selectedMenuIds.has(getMenuKey(menu))
            return (
              <button
                key={menu.id}
                className={`menu-card ${isSelected ? 'selected' : ''}`}
                onClick={() => handleSelectMenu(menu)}
                aria-pressed={isSelected}
              >
                {isSelected && <div className="menu-card-check" aria-hidden="true">✓</div>}
                <div className="menu-card-placeholder"><MenuImage name={menu.name} /></div>
                <div className="menu-card-name">{menu.name}</div>
                <div className="menu-card-price">{priceText(menu)}</div>
                <div className="menu-card-description">{menu.description}</div>
                {/* 선택 문구 자리는 항상 확보해 두어, 선택해도 카드 안의 내용이 움직이지 않는다 */}
                <div className="menu-card-selected-slot">
                  {isSelected && <div className="menu-card-selected-label">✓ 선택됨 · 다시 누르면 취소</div>}
                </div>
              </button>
            )
          })}
        </div>

        {/* 안내 문구와 선택 요약은 같은 높이의 자리를 쓴다 → 처음 메뉴를 골라도 위의 카드가 움직이지 않음 */}
        <div className="menu-bottom-slot">
        {pickedMenus.length > 0 ? (
          <div className="menu-selection-summary" role="status">
            <div className="menu-selection-head">
              <span className="menu-selection-title">
                지금 고른 메뉴 <strong>{pickedMenus.length}개</strong>
              </span>
              <span className="menu-selection-price">
                {pickedTotal.toLocaleString()}원{hasUnsettledSet ? '부터' : ''}
              </span>
            </div>
            <div className="menu-selection-names">{pickedNames}</div>
            <div className="menu-selection-note">
              {hasUnsettledSet ? (
                '아직 담기 전이에요. 세트는 옵션에 따라 금액이 달라져요.'
              ) : (
                <>
                  아직 담기 전이에요. 아래 <strong>선택 완료</strong>를 누르면 담겨요.
                </>
              )}
            </div>
          </div>
        ) : (
          <p className="menu-tip">
            메뉴를 누르면 선택만 됩니다. 다 고른 뒤 아래 <strong>선택 완료</strong>를 눌러주세요.
          </p>
        )}
        </div>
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
