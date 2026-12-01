import React, { createContext, useState, useContext, ReactNode } from 'react'
import { MenuItem, MenuCategory, getCartTotal } from '../data/menuData'

// 장바구니 항목 하나의 수량 범위 (최소 1개, 최대 99개). 삭제는 수량이 아니라 "빼기"로만 한다.
export const MIN_CART_QUANTITY = 1
export const MAX_CART_QUANTITY = 99

export type OrderType = 'dinein' | 'takeout' | null
export type TextSize = 'normal' | 'large'
// 주문 모드: 일반 주문 / 쉬운 주문 (화면에 표시하는 이름은 아직 바꾸지 않음)
export type OrderMode = 'normal' | 'easy'

// 접근성 설정: 주문 모드와 따로따로 바꿀 수 있는 값들
export interface AccessibilitySettings {
  textSize: TextSize // 글자 크기
  voiceEnabled: boolean // 음성 안내 켜짐 여부
  voiceRate: number // 음성 재생 속도 (1 이 기본, 작을수록 느림)
  highContrast: boolean // 고대비 켜짐 여부 (아직 화면에 적용되는 CSS 는 없음)
}

export const DEFAULT_VOICE_RATE = 0.85
const MIN_VOICE_RATE = 0.5
const MAX_VOICE_RATE = 1.5

// 주문 모드를 고르면 아래 기본값이 한 번에 적용된다.
// 적용 뒤에는 각 설정을 따로 바꿔도 주문 모드나 다른 설정은 바뀌지 않는다.
export const ORDER_MODE_PRESETS: Record<OrderMode, AccessibilitySettings> = {
  // 일반 주문: 기존 일반 화면 (기본 글씨, 음성 없음)
  normal: { textSize: 'normal', voiceEnabled: false, voiceRate: DEFAULT_VOICE_RATE, highContrast: false },
  // 쉬운 주문: 기존 큰 글씨 모드 (큰 글씨 + 음성 안내 자동 켜짐)
  easy: { textSize: 'large', voiceEnabled: true, voiceRate: DEFAULT_VOICE_RATE, highContrast: false }
}

export interface OrderItem {
  menuItem: MenuItem
  selectedDrink: string
  selectedSide: string
  quantity: number
}

// ===== 임시 선택(draft) =====
// "아직 장바구니에 담지 않은" 선택 내용. 장바구니(cart)에 담긴 것과 구분해서 따로 관리한다.
// 화면을 오가도 사라지지 않도록 화면 안의 state 가 아니라 여기에 둔다.
// 장바구니에 담기는 순간 임시 선택에서는 빠지므로, 이전 화면으로 돌아갔다가 다시 진행해도 중복으로 담기지 않는다.
export interface DraftSetOption {
  drink: string // 고른 음료 id
  side: string // 고른 사이드 id
}

interface DraftSelection {
  menuIds: string[] // 메뉴 화면에서 고른 메뉴 id (단품·세트 모두, 담기면 제거됨)
  setOptions: Record<string, DraftSetOption> // 세트 id → 그 세트의 임시 옵션 (세트마다 독립)
}

const EMPTY_DRAFT: DraftSelection = { menuIds: [], setOptions: {} }

interface OrderContextType {
  orderType: OrderType
  setOrderType: (type: OrderType) => void
  orderMode: OrderMode
  setOrderMode: (mode: OrderMode) => void // 모드를 고르며 기본 설정을 한꺼번에 적용
  textSize: TextSize
  setTextSize: (size: TextSize) => void
  voiceEnabled: boolean
  setVoiceEnabled: (enabled: boolean) => void
  voiceRate: number
  setVoiceRate: (rate: number) => void
  highContrast: boolean
  setHighContrast: (enabled: boolean) => void
  selectedMenuItem: MenuItem | null
  setSelectedMenuItem: (item: MenuItem | null) => void
  selectedMenuItems: MenuItem[]
  setSelectedMenuItems: (items: MenuItem[]) => void
  menuCategory: MenuCategory // 메뉴 화면에서 마지막으로 보던 카테고리 탭 (화면을 오가도 유지)
  setMenuCategory: (category: MenuCategory) => void
  draftMenuIds: string[]
  draftSetOptions: Record<string, DraftSetOption>
  toggleDraftMenu: (menuId: string) => void // 메뉴 선택/해제 (해제하면 그 메뉴의 임시 옵션도 지움)
  setDraftSetOption: (menuId: string, option: DraftSetOption) => void // 세트의 임시 옵션 저장
  removeFromDraft: (menuIds: string[]) => void // 장바구니에 담은 메뉴를 임시 선택에서 뺌
  cart: OrderItem[]
  addToCart: (item: OrderItem) => void
  removeFromCart: (menuItemId: string) => void
  removeFromCartByIndex: (index: number) => void
  updateCartItem: (index: number, item: OrderItem) => void
  changeCartQuantity: (index: number, delta: number) => void // 해당 항목의 수량을 delta 만큼 변경 (1~99 범위 유지)
  editingCartIndex: number | null
  setEditingCartIndex: (index: number | null) => void
  totalPrice: number
  orderNumber: string | null
  completeOrder: () => void
  resetOrder: () => void
}

const OrderContext = createContext<OrderContextType | undefined>(undefined)

export const OrderProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [orderType, setOrderType] = useState<OrderType>(null)
  // 주문 모드와 접근성 설정은 각각 독립된 state (기본값은 일반 주문)
  const [orderMode, setOrderModeState] = useState<OrderMode>('normal')
  const [textSize, setTextSize] = useState<TextSize>(ORDER_MODE_PRESETS.normal.textSize)
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(ORDER_MODE_PRESETS.normal.voiceEnabled)
  const [voiceRate, setVoiceRateState] = useState<number>(ORDER_MODE_PRESETS.normal.voiceRate)
  const [highContrast, setHighContrast] = useState<boolean>(ORDER_MODE_PRESETS.normal.highContrast)
  const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(null)
  const [selectedMenuItems, setSelectedMenuItems] = useState<MenuItem[]>([])
  const [draft, setDraft] = useState<DraftSelection>(EMPTY_DRAFT)
  const [menuCategory, setMenuCategory] = useState<MenuCategory>('set')
  const [cart, setCart] = useState<OrderItem[]>([])
  const [orderNumber, setOrderNumber] = useState<string | null>(null)
  const [editingCartIndex, setEditingCartIndex] = useState<number | null>(null)

  // 메뉴를 고르거나(없으면 추가) 해제한다(있으면 제거). 해제하면 그 메뉴의 임시 옵션도 함께 지운다.
  const toggleDraftMenu = (menuId: string) => {
    setDraft(prev => {
      if (prev.menuIds.includes(menuId)) {
        const { [menuId]: _removed, ...restOptions } = prev.setOptions
        return { menuIds: prev.menuIds.filter(id => id !== menuId), setOptions: restOptions }
      }
      return { ...prev, menuIds: [...prev.menuIds, menuId] }
    })
  }

  // 세트 하나의 임시 옵션을 저장한다. 다른 세트의 옵션에는 영향을 주지 않는다.
  const setDraftSetOption = (menuId: string, option: DraftSetOption) => {
    setDraft(prev => ({ ...prev, setOptions: { ...prev.setOptions, [menuId]: option } }))
  }

  // 장바구니에 담긴 메뉴를 임시 선택에서 뺀다. (장바구니에 담는 호출과 같은 이벤트 안에서 함께 호출한다)
  const removeFromDraft = (menuIds: string[]) => {
    setDraft(prev => {
      const setOptions = { ...prev.setOptions }
      menuIds.forEach(id => delete setOptions[id])
      return { menuIds: prev.menuIds.filter(id => !menuIds.includes(id)), setOptions }
    })
  }

  const addToCart = (item: OrderItem) => {
    // 함수형 업데이트: 같은 순간에 여러 번 호출되어도(예: 단품 여러 개를 한 번에 담을 때)
    // 매번 "가장 최신 장바구니"에 이어 붙여서 앞에 담은 메뉴가 덮어써지지 않는다.
    setCart(prev => [...prev, item])
  }

  const removeFromCart = (menuItemId: string) => {
    setCart(cart.filter(item => item.menuItem.id !== menuItemId))
  }

  const removeFromCartByIndex = (index: number) => {
    setCart(cart.filter((_, i) => i !== index))
  }

  const updateCartItem = (index: number, item: OrderItem) => {
    const newCart = [...cart]
    newCart[index] = item
    setCart(newCart)
    setEditingCartIndex(null)
  }

  // 수량 변경: 함수형 업데이트라서 버튼을 빠르게 여러 번 눌러도(같은 순간에 여러 번 호출되어도)
  // 매번 "가장 최신 장바구니"를 기준으로 계산되어 수량이 어긋나지 않는다.
  // 그 항목의 메뉴·옵션은 그대로 두고 수량만 바꾸며, 다른 항목에는 영향이 없다.
  const changeCartQuantity = (index: number, delta: number) => {
    setCart(prev =>
      prev.map((item, i) =>
        i === index
          ? { ...item, quantity: Math.min(MAX_CART_QUANTITY, Math.max(MIN_CART_QUANTITY, item.quantity + delta)) }
          : item
      )
    )
  }

  // 금액 계산은 menuData 의 공통 함수를 사용한다.
  const totalPrice = getCartTotal(cart)

  // 주문 모드를 바꾸면서 그 모드의 기본 설정을 적용한다. (장바구니 등 주문 내용은 건드리지 않음)
  const setOrderMode = (mode: OrderMode) => {
    const preset = ORDER_MODE_PRESETS[mode]
    setOrderModeState(mode)
    setTextSize(preset.textSize)
    setVoiceEnabled(preset.voiceEnabled)
    setVoiceRateState(preset.voiceRate)
    setHighContrast(preset.highContrast)
  }

  // 음성 속도는 너무 느리거나 빠르지 않도록 범위를 제한한다.
  const setVoiceRate = (rate: number) => {
    if (!Number.isFinite(rate)) return
    setVoiceRateState(Math.min(MAX_VOICE_RATE, Math.max(MIN_VOICE_RATE, rate)))
  }

  const completeOrder = () => {
    const number = String(Math.floor(Math.random() * 900) + 100)
    setOrderNumber(number)
    setDraft(EMPTY_DRAFT) // 주문이 끝나면 임시 선택도 비움
  }

  const resetOrder = () => {
    setOrderType(null)
    setOrderMode('normal') // 주문 모드와 접근성 설정을 일반 주문 기본값으로 되돌림
    setSelectedMenuItem(null)
    setSelectedMenuItems([])
    setDraft(EMPTY_DRAFT) // 임시 선택(메뉴·옵션)도 초기화
    setMenuCategory('set') // 새 주문은 기본 탭(세트)부터
    setEditingCartIndex(null)
    setCart([])
    setOrderNumber(null)
  }

  return (
    <OrderContext.Provider
      value={{
        orderType,
        setOrderType,
        orderMode,
        setOrderMode,
        textSize,
        setTextSize,
        voiceEnabled,
        setVoiceEnabled,
        voiceRate,
        setVoiceRate,
        highContrast,
        setHighContrast,
        selectedMenuItem,
        setSelectedMenuItem,
        selectedMenuItems,
        setSelectedMenuItems,
        menuCategory,
        setMenuCategory,
        draftMenuIds: draft.menuIds,
        draftSetOptions: draft.setOptions,
        toggleDraftMenu,
        setDraftSetOption,
        removeFromDraft,
        cart,
        addToCart,
        removeFromCart,
        removeFromCartByIndex,
        updateCartItem,
        changeCartQuantity,
        editingCartIndex,
        setEditingCartIndex,
        totalPrice,
        orderNumber,
        completeOrder,
        resetOrder
      }}
    >
      {children}
    </OrderContext.Provider>
  )
}

export const useOrder = () => {
  const context = useContext(OrderContext)
  if (!context) {
    throw new Error('useOrder must be used within OrderProvider')
  }
  return context
}
