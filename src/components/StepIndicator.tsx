import React from 'react'
import './StepIndicator.css'

interface StepIndicatorProps {
  // 현재 단계 (1: 메뉴 선택, 2: 옵션 선택, 3: 주문 확인, 4: 모두 완료)
  current: 1 | 2 | 3 | 4
}

const steps = ['메뉴 선택', '옵션 선택', '주문 확인']

export const StepIndicator: React.FC<StepIndicatorProps> = ({ current }) => {
  return (
    <div className="step-indicator">
      {steps.map((label, i) => {
        const step = i + 1
        const state = step < current ? 'done' : step === current ? 'current' : 'todo'
        return (
          <div key={label} className={`step-item ${state}`}>
            {state === 'done' && <span className="step-check">✓</span>}
            <span>
              {step} {label}
            </span>
            {state === 'current' && <span className="step-now">지금 단계</span>}
          </div>
        )
      })}
    </div>
  )
}
