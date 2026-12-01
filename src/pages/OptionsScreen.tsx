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
import { useJustOpened } from '../hooks/useClickGuard'
import { withObjectParticle } from '../utils/korean'
import { drinkOptions, sideOptions, getUnitPrice } from '../data/menuData'
import './OptionsScreen.css'

interface OptionsScreenProps {
  onNext: () => void
  onBack: () => void
  onAddMore?: () => void
}

// 옵션을 아직 고르지 않은 세트의 기본 선택
const DEFAULT_DRINK = 'drink-cola'
const DEFAULT_SIDE = 'side-fries'

// 쉬운 주문의 단계: 구성 요약(기본 구성) → 음료 → 사이드 → 구성 확인
type OptionStep = 'summary' | 'drink' | 'side' | 'confirm'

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
    draftSetOptions,
    setDraftSetOption,
    removeFromDraft,
    orderMode,
    cart
  } = useOrder()

  const isEasy = orderMode === 'easy'
  const isEditMode = editingCartIndex !== null
  const editingItem = editingCartIndex !== null ? cart[editingCartIndex] : undefined

  // 옵션 수정 모드(이미 담긴 항목 수정)에서만 이 화면 안의 state 를 쓴다.
  // 새로 담는 세트의 옵션은 OrderContext 의 임시 선택(draft)에 세트별로 저장되어, 이전 화면에 다녀와도 유지된다.
  const [editDrink, setEditDrink] = useState<string>(editingItem?.selectedDrink || DEFAULT_DRINK)
  const [editSide, setEditSide] = useState<string>(editingItem?.selectedSide || DEFAULT_SIDE)
  // 세트를 장바구니에 담은 직후 다음 세트로 넘어가기 전(약 1초) 동안, 방금 고른 옵션을 화면에 그대로 보여 주기 위한 값
  const [justAdded, setJustAdded] = useState<{ id: string; drink: string; side: string } | null>(null)

  const draftOption = selectedMenuItem ? draftSetOptions[selectedMenuItem.id] : undefined
  const addedHere = !isEditMode && justAdded && selectedMenuItem && justAdded.id === selectedMenuItem.id ? justAdded : null
  const selectedDrink = isEditMode ? editDrink : (addedHere?.drink ?? draftOption?.drink ?? DEFAULT_DRINK)
  const selectedSide = isEditMode ? editSide : (addedHere?.side ?? draftOption?.side ?? DEFAULT_SIDE)

  // 쉬운 주문의 현재 단계. 세트가 바뀌면(여러 세트를 순서대로 처리) 자동으로 첫 단계(구성 요약)부터 다시 시작한다.
  // 옵션 수정은 이미 담긴 세트를 바꾸려는 것이므로 음료 선택부터 시작한다.
  const [stepState, setStepState] = useState<{ id: string; step: OptionStep }>({ id: '', step: 'summary' })
  const startStep: OptionStep = isEditMode ? 'drink' : 'summary'
  const step: OptionStep = selectedMenuItem && stepState.id === selectedMenuItem.id ? stepState.step : startStep
  const goStep = (next: OptionStep) => {
    if (selectedMenuItem) setStepState({ id: selectedMenuItem.id, step: next })
  }

  const [showToast, setShowToast] = useState(false)
  const { speak } = useVoice()

  // 이중 담기 방지: "담기" 버튼을 누른 뒤 다음 화면/다음 세트로 넘어가기 전(약 1초) 동안
  // 같은 버튼이 또 눌려도 무시한다. state 가 아닌 ref 를 쓰는 이유는 값이 바로 반영되어야 하기 때문이다.
  const isSubmittingRef = useRef(false)
  // 메뉴 화면의 "선택 완료"를 빠르게 두 번 눌렀을 때 두 번째 클릭이 여기 "담기" 버튼에 닿아 의도치 않게 담기는 것을 방지
  const isJustOpened = useJustOpened()
  const submitTimerRef = useRef<number | undefined>(undefined)

  // 화면을 벗어나면(예: 이전 버튼) 예약해 둔 화면 이동이 뒤늦게 실행되지 않도록 정리한다.
  useEffect(() => {
    return () => window.clearTimeout(submitTimerRef.current)
  }, [])

  // ----- 안내 음성 (쉬운 주문은 단계마다, 일반 주문은 기존 문구) -----
  const selectedDrinkObj = drinkOptions.find(d => d.id === selectedDrink)
  const selectedSideObj = sideOptions.find(s => s.id === selectedSide)
  const menuName = selectedMenuItem?.name ?? ''
  const totalPrice = selectedMenuItem ? getUnitPrice(selectedMenuItem, selectedDrink, selectedSide) : 0
  const isCustomConfig = selectedDrink !== DEFAULT_DRINK || selectedSide !== DEFAULT_SIDE
  const summaryButtonLabel = isCustomConfig ? '이 구성으로 담기' : '기본 구성으로 담기'
  const configSentence = `음료는 ${selectedDrinkObj?.name ?? ''}, 사이드는 ${selectedSideObj?.name ?? ''}, 합계는 ${totalPrice.toLocaleString()}원입니다.`

  const easyGuide: Record<OptionStep, string> = {
    summary: `${menuName}의 ${isCustomConfig ? '선택하신' : '기본'} 구성입니다. ${configSentence} 이대로 담으려면 ${summaryButtonLabel}를, 바꾸려면 음료·사이드 변경하기를 눌러 주세요.`,
    drink: `음료를 선택해 주세요. 지금은 ${selectedDrinkObj?.name ?? ''}가 선택되어 있습니다. 고르셨으면 다음 버튼을 눌러 주세요.`,
    side: `사이드를 선택해 주세요. 지금은 ${selectedSideObj?.name ?? ''}이 선택되어 있습니다. 고르셨으면 다음 버튼을 눌러 주세요.`,
    confirm: `구성을 확인해 주세요. ${menuName}, ${configSentence} 맞으면 아래 담기 버튼을 눌러 주세요.`
  }
  const easyHelp: Record<OptionStep, string> = {
    summary: '기본 구성으로 바로 담거나, 음료와 사이드를 바꿀 수 있습니다. 이전 버튼을 누르면 메뉴 화면으로 돌아갑니다.',
    drink: '원하는 음료를 눌러 고르세요. 다 고르면 다음 버튼을 누르세요. 이전 버튼을 누르면 이전 단계로 돌아갑니다.',
    side: '원하는 사이드를 눌러 고르세요. 다 고르면 다음 버튼을 누르세요. 이전 버튼을 누르면 음료 고르기로 돌아갑니다.',
    confirm: '고른 구성과 합계를 확인하세요. 맞으면 담기 버튼을, 바꾸려면 이전 버튼이나 바꾸기 버튼을 누르세요.'
  }

  // 세트나 단계가 바뀔 때마다 안내를 다시 읽는다.
  useScreenGuide(
    isEasy ? easyGuide[step] : '함께 드실 음료와 사이드를 하나씩 선택해 주세요.',
    isEasy ? easyHelp[step] : '음료와 사이드를 하나씩 눌러 선택하세요. 선택이 끝나면 아래의 버튼을 눌러 다음으로 가세요.',
    { key: `${selectedMenuItem?.id ?? ''}:${isEasy ? step : ''}` }
  )

  // 옵션을 고르면 이름을 읽어 주고, 추가 금액이 있으면 함께 알려 준다.
  const announceOption = (name: string, price: number) => {
    const extra = price > 0 ? ` ${price.toLocaleString()}원이 추가됩니다.` : ''
    speak(`${withObjectParticle(name)} 선택하셨습니다.${extra}`)
  }

  if (!selectedMenuItem) {
    return <div>메뉴를 선택하지 않았습니다</div>
  }

  // 음료/사이드 선택: 수정 모드는 화면 state 에, 새로 담는 세트는 임시 선택(draft)에 저장한다.
  // 이미 담는 중(담기 버튼을 누른 직후)에는 무시해서, 장바구니에 담긴 세트의 임시 옵션이 다시 생기지 않게 한다.
  const chooseDrink = (drinkId: string) => {
    if (isEditMode) setEditDrink(drinkId)
    else if (!isSubmittingRef.current) setDraftSetOption(selectedMenuItem.id, { drink: drinkId, side: selectedSide })
  }
  const chooseSide = (sideId: string) => {
    if (isEditMode) setEditSide(sideId)
    else if (!isSubmittingRef.current) setDraftSetOption(selectedMenuItem.id, { drink: selectedDrink, side: sideId })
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
    // 화면이 열린 직후의 클릭이거나, 이미 담는 중이면 무시
    if (isJustOpened() || isSubmittingRef.current) return
    isSubmittingRef.current = true

    if (isEditMode && editingCartIndex !== null) {
      updateCartItem(editingCartIndex, {
        menuItem: selectedMenuItem,
        selectedDrink,
        selectedSide,
        quantity: cart[editingCartIndex].quantity // 옵션을 바꿔도 수량은 유지
      })
      setShowToast(true)
      submitTimerRef.current = window.setTimeout(() => {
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
    // 장바구니에 담았으므로 임시 선택에서는 뺀다. (이전 화면으로 돌아갔다 다시 진행해도 중복으로 담기지 않음)
    removeFromDraft([selectedMenuItem.id])
    setJustAdded({ id: selectedMenuItem.id, drink: selectedDrink, side: selectedSide })
    setShowToast(true)

    const remainingMenus = selectedMenuItems.filter((_, i) => i > setIndex)

    submitTimerRef.current = window.setTimeout(() => {
      if (remainingMenus.length > 0) {
        // 다음 세트의 옵션을 이어서 고름 (다음 세트는 다시 담을 수 있도록 잠금 해제)
        isSubmittingRef.current = false
        setJustAdded(null)
        setSelectedMenuItem(remainingMenus[0]) // 다음 세트의 옵션은 임시 선택에서 읽어 오므로(없으면 기본값) 따로 초기화하지 않음
      } else {
        // 다 골랐으면 주문 확인 화면으로
        setSelectedMenuItem(null)
        setSelectedMenuItems([])
        onNext()
      }
    }, 1000)
  }

  const priceText = (price: number) => (price > 0 ? `+${price.toLocaleString()}원` : '추가 금액 없음')

  const isLastSet = !isEditMode && setIndex === selectedMenuItems.length - 1
  const nextLabel = isEditMode ? '수정 완료' : isLastSet ? '담고 주문 확인' : '담고 다음 세트'

  // ----- 옵션 카드 (이미지 · 이름 · 추가 금액 · 선택 상태) -----
  const optionCard = (id: string, name: string, price: number, isSelected: boolean, onPick: () => void) => (
    <button
      key={id}
      className={`option-card ${isSelected ? 'selected' : ''}`}
      onClick={() => {
        onPick()
        announceOption(name, price)
      }}
      aria-pressed={isSelected}
    >
      {isSelected && <div className="option-card-check" aria-hidden="true">✓</div>}
      <div className="option-card-image"><MenuImage name={name} /></div>
      <div className="option-card-label">{name}</div>
      <div className="option-card-info">{isSelected ? `✓ 선택됨 · ${priceText(price)}` : priceText(price)}</div>
    </button>
  )
  const drinkCards = drinkOptions.map(d => optionCard(d.id, d.name, d.price, selectedDrink === d.id, () => chooseDrink(d.id)))
  const sideCards = sideOptions.map(s => optionCard(s.id, s.name, s.price, selectedSide === s.id, () => chooseSide(s.id)))

  // ----- 쉬운 주문: 구성 카드(음료·사이드 이미지와 이름, 추가 금액, 합계) -----
  const configRow = (kind: string, name: string, price: number, target: OptionStep | null) => (
    <div className="easy-config-row">
      <div className="easy-config-img"><MenuImage name={name} /></div>
      <div className="easy-config-text">
        <span className="easy-config-kind">{kind}</span>
        <span className="easy-config-name">{name}</span>
        <span className="easy-config-extra">{priceText(price)}</span>
      </div>
      {target && (
        <button className="easy-config-change" onClick={() => goStep(target)}>
          바꾸기
        </button>
      )}
    </div>
  )
  const configCard = (withChange: boolean) => (
    <div className="easy-config-card">
      {configRow('음료', selectedDrinkObj?.name ?? '', selectedDrinkObj?.price ?? 0, withChange ? 'drink' : null)}
      {configRow('사이드', selectedSideObj?.name ?? '', selectedSideObj?.price ?? 0, withChange ? 'side' : null)}
      <div className="easy-config-total">
        <span>합계</span>
        <span className="current-price">{totalPrice.toLocaleString()}원</span>
      </div>
    </div>
  )
  // 음료·사이드 고르는 중에도 현재 구성과 가격을 한눈에 보여 주는 줄
  const miniSummary = (
    <div className="easy-mini-summary">
      <span>
        지금 구성 <strong>{selectedDrinkObj?.name} · {selectedSideObj?.name}</strong>
      </span>
      <span className="current-price">{totalPrice.toLocaleString()}원</span>
    </div>
  )
  const stepChips = (
    <div className="easy-step-chips" aria-label="구성 변경 순서">
      {([['drink', '① 음료'], ['side', '② 사이드'], ['confirm', '③ 구성 확인']] as [OptionStep, string][]).map(([s, label]) => (
        <span key={s} className={`easy-step-chip ${step === s ? 'current' : ''}`}>{label}</span>
      ))}
    </div>
  )

  const easyTitles: Record<OptionStep, string> = {
    summary: isCustomConfig ? '선택한 구성이에요' : '기본 구성이에요',
    drink: '음료를 골라주세요',
    side: '사이드를 골라주세요',
    confirm: '구성을 확인해주세요'
  }

  // 쉬운 주문 하단 버튼: 단계마다 이전 단계로 돌아가는 "이전"과 다음으로 가는 주 버튼
  const easyFooter = (() => {
    switch (step) {
      case 'summary':
        return { back: handleBackClick, backLabel: '이전', main: handleNext, mainLabel: summaryButtonLabel }
      case 'drink':
        return {
          back: isEditMode ? handleBackClick : () => goStep('summary'),
          backLabel: isEditMode ? '수정 취소' : '이전',
          main: () => goStep('side'),
          mainLabel: '다음: 사이드 고르기'
        }
      case 'side':
        return { back: () => goStep('drink'), backLabel: '이전', main: () => goStep('confirm'), mainLabel: '다음: 구성 확인' }
      default:
        return { back: () => goStep('side'), backLabel: '이전', main: handleNext, mainLabel: nextLabel }
    }
  })()

  return (
    <div className={`options-screen ${isEasy ? 'options-easy' : ''}`}>
      <Header showHelp />
      <StepIndicator current={2} />
      <OrderInfoBar />

      <div className="options-content">
        {isEasy ? (
          <>
            <h2 className="options-title">
              {selectedMenuItem.name} {easyTitles[step]}
            </h2>
            <p className="options-subtitle">
              {step === 'summary' ? '이대로 담거나, 음료와 사이드를 바꿀 수 있어요.' : '아래에서 하나를 눌러 고르세요.'}
              {showSetCount && ` (세트 ${setIndex + 1} / ${selectedMenuItems.length})`}
            </p>

            <div className="selected-menu-box">
              <div className="selected-menu-image"><MenuImage name={selectedMenuItem.name} /></div>
              <div className="selected-menu-info">
                <div className="selected-menu-name">{selectedMenuItem.name}</div>
                <div className="selected-menu-price">기본 {selectedMenuItem.price.toLocaleString()}원</div>
              </div>
            </div>

            {step === 'summary' && (
              <>
                {configCard(false)}
                <button className="easy-change-btn" onClick={() => goStep('drink')}>
                  음료·사이드 변경하기
                </button>
              </>
            )}

            {step === 'drink' && (
              <>
                {stepChips}
                <div className="options-section">
                  <h3 className="options-section-title">음료</h3>
                  <div className="options-grid">{drinkCards}</div>
                </div>
                {miniSummary}
              </>
            )}

            {step === 'side' && (
              <>
                {stepChips}
                <div className="options-section">
                  <h3 className="options-section-title">사이드</h3>
                  <div className="options-grid options-grid-2">{sideCards}</div>
                </div>
                {miniSummary}
              </>
            )}

            {step === 'confirm' && (
              <>
                {stepChips}
                {configCard(true)}
              </>
            )}
          </>
        ) : (
          <>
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
              <div className="options-grid">{drinkCards}</div>
            </div>

            <div className="options-section">
              <h3 className="options-section-title">2. 사이드를 선택해주세요</h3>
              <div className="options-grid">{sideCards}</div>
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
          </>
        )}
      </div>

      <div className="options-footer">
        {isEasy ? (
          <>
            <Button variant="secondary" onClick={easyFooter.back}>
              {easyFooter.backLabel}
            </Button>
            <Button variant="primary" onClick={easyFooter.main}>
              {easyFooter.mainLabel}
            </Button>
          </>
        ) : (
          <>
            <Button variant="secondary" onClick={handleBackClick}>
              {isEditMode ? '수정 취소' : '이전'}
            </Button>
            <Button variant="primary" onClick={handleNext}>
              {nextLabel}
            </Button>
          </>
        )}
      </div>

      <Toast
        message={isEditMode ? '메뉴가 수정되었습니다' : '메뉴가 장바구니에 추가되었습니다'}
        visible={showToast}
      />
    </div>
  )
}
