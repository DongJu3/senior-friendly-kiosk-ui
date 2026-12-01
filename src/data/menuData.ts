export interface MenuItem {
  id: string
  name: string
  price: number
  category: 'recommended' | 'set' | 'burger' | 'side' | 'drink'
  description: string
}

// 메뉴 카테고리 (추천·세트·버거·사이드·음료)
export type MenuCategory = MenuItem['category']

export interface DrinkOption {
  id: string
  name: string
  price: number
}

export interface SideOption {
  id: string
  name: string
  price: number
}

export const menuItems: MenuItem[] = [
  // 추천
  { id: 'rec1', name: '불고기버거 세트', price: 7500, category: 'recommended', description: '버거 + 사이드 + 음료' },
  { id: 'rec2', name: '치킨버거 세트', price: 8000, category: 'recommended', description: '버거 + 사이드 + 음료' },
  { id: 'rec3', name: '새우버거 세트', price: 8200, category: 'recommended', description: '버거 + 사이드 + 음료' },
  { id: 'rec4', name: '더블버거 세트', price: 9000, category: 'recommended', description: '버거 + 사이드 + 음료' },

  // 세트
  { id: 'set1', name: '불고기버거 세트', price: 7500, category: 'set', description: '버거 + 사이드 + 음료' },
  { id: 'set2', name: '치킨버거 세트', price: 8000, category: 'set', description: '버거 + 사이드 + 음료' },
  { id: 'set3', name: '새우버거 세트', price: 8200, category: 'set', description: '버거 + 사이드 + 음료' },
  { id: 'set4', name: '더블버거 세트', price: 9000, category: 'set', description: '버거 + 사이드 + 음료' },

  // 버거
  { id: 'burg1', name: '불고기버거', price: 5500, category: 'burger', description: '한우 불고기를 사용한 버거' },
  { id: 'burg2', name: '치킨버거', price: 5800, category: 'burger', description: '담백한 치킨 버거' },
  { id: 'burg3', name: '새우버거', price: 6000, category: 'burger', description: '통통한 새우가 가득' },
  { id: 'burg4', name: '더블버거', price: 7500, category: 'burger', description: '2개의 버거 패티' },

  // 사이드
  { id: 'side1', name: '감자튀김', price: 3000, category: 'side', description: '바삭한 감자튀김' },
  { id: 'side2', name: '치즈스틱', price: 3500, category: 'side', description: '뜨거운 치즈스틱' },
  { id: 'side3', name: '너겟', price: 3200, category: 'side', description: '황금빛 너겟' },
  { id: 'side4', name: '옥수수', price: 2500, category: 'side', description: '달콤한 옥수수' },

  // 음료
  { id: 'drink1', name: '콜라', price: 2000, category: 'drink', description: '차가운 콜라' },
  { id: 'drink2', name: '사이다', price: 2000, category: 'drink', description: '상큼한 사이다' },
  { id: 'drink3', name: '제로콜라', price: 2000, category: 'drink', description: '제로 칼로리 콜라' },
  { id: 'drink4', name: '오렌지주스', price: 3000, category: 'drink', description: '신선한 오렌지 주스' },
]

export const drinkOptions: DrinkOption[] = [
  { id: 'drink-cola', name: '콜라', price: 0 },
  { id: 'drink-cider', name: '사이다', price: 0 },
  { id: 'drink-zero', name: '제로콜라', price: 0 },
]

export const sideOptions: SideOption[] = [
  { id: 'side-fries', name: '감자튀김', price: 0 },
  { id: 'side-cheese', name: '치즈스틱', price: 500 },
]

export const getMenuItemsByCategory = (category: string): MenuItem[] => {
  return menuItems.filter(item => item.category === category)
}

// 같은 메뉴가 "추천" 탭과 원래 탭(세트 등)에 id 만 다르게 중복으로 들어 있다(예: rec1 / set1 = 불고기버거 세트).
// 선택·임시 선택에서는 이 함수가 돌려주는 "대표 id"(추천이 아닌 쪽)만 쓰므로, 어느 탭에서 골라도 같은 메뉴로 취급되어
// 두 탭에 모두 선택 표시가 되고 같은 세트가 실수로 두 번 담기지 않는다.
// (일부러 같은 메뉴를 여러 개 주문하는 것은 수량 변경(+)이나 옵션을 다르게 해서 다시 담는 방식으로 그대로 가능)
export const getMenuKey = (menu: MenuItem): string => {
  if (menu.category !== 'recommended') return menu.id
  return menuItems.find(m => m.category !== 'recommended' && m.name === menu.name)?.id ?? menu.id
}

// 음료·사이드 옵션을 골라야 하는 세트 메뉴인지 확인
export const isSetMenu = (item: MenuItem): boolean => {
  return item.name.includes('세트')
}

// ===== 가격 계산 (앱 전체에서 이 함수들만 사용한다) =====
// 금액은 아래 메뉴·옵션 데이터의 price 값만 참조한다. 가격 숫자를 다른 곳에 직접 쓰지 않는다.

// 가격 계산에 필요한 주문 항목의 모양 (OrderContext 의 OrderItem 과 호환)
export interface PricedItem {
  menuItem: MenuItem
  selectedDrink: string // 단품이면 빈 문자열
  selectedSide: string // 단품이면 빈 문자열
  quantity: number
}

// 1개 가격 = 메뉴 가격 + 선택한 음료 추가 금액 + 선택한 사이드 추가 금액
// 단품은 옵션 ID가 빈 문자열이라 옵션 금액이 0으로 계산된다.
export const getUnitPrice = (menuItem: MenuItem, selectedDrink: string, selectedSide: string): number => {
  const drinkPrice = drinkOptions.find(d => d.id === selectedDrink)?.price ?? 0
  const sidePrice = sideOptions.find(s => s.id === selectedSide)?.price ?? 0
  return menuItem.price + drinkPrice + sidePrice
}

// 주문 항목 하나의 금액 = 1개 가격 × 수량 (수량 변경 기능이 생겨도 이 함수를 그대로 쓴다)
export const getLineTotal = (item: PricedItem): number =>
  getUnitPrice(item.menuItem, item.selectedDrink, item.selectedSide) * item.quantity

// 장바구니 전체 금액
export const getCartTotal = (cart: PricedItem[]): number =>
  cart.reduce((sum, item) => sum + getLineTotal(item), 0)

// 장바구니 전체 주문 수량 (항목별 수량의 합. 항목 수가 아니라 "몇 개를 주문했는지")
export const getCartQuantity = (cart: PricedItem[]): number =>
  cart.reduce((sum, item) => sum + item.quantity, 0)

// 메뉴 이름 → 이미지 경로 (public 폴더 기준, 배포 환경에서도 동작하는 절대 웹 경로)
// 이미지가 없는 메뉴는 등록하지 않으며, 다른 이미지로 대체하지 않는다.
const MENU_IMAGE_DIR = '/easy-burger-menu-images'
const menuImageByName: Record<string, string> = {
  // 세트
  '불고기버거 세트': 'bulgogi-burger-set.png',
  '치킨버거 세트': 'chicken-burger-set.png',
  '새우버거 세트': 'shrimp-burger-set.png',
  '더블버거 세트': 'double-burger-set.png',
  // 버거 단품
  '불고기버거': 'bulgogi-burger.png',
  '치킨버거': 'chicken-burger.png',
  '새우버거': 'shrimp-burger.png',
  '더블버거': 'double-burger.png',
  // 사이드
  '감자튀김': 'french-fries.png',
  '치즈스틱': 'cheese-sticks.png',
  '너겟': 'nuggets.png',
  '옥수수': 'corn.png',
  // 음료
  '콜라': 'cola.png',
  '사이다': 'cider.png',
  '제로콜라': 'zero-cola.png',
  '오렌지주스': 'orange-juice.png',
}

export const getMenuImage = (name: string): string | undefined => {
  const file = menuImageByName[name]
  return file ? `${MENU_IMAGE_DIR}/${file}` : undefined
}
