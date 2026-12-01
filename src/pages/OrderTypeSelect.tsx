import React from 'react'
import { Header } from '../components/Header'
import { Button } from '../components/Button'
import { useScreenGuide } from '../hooks/useScreenGuide'
import './OrderTypeSelect.css'

interface OrderTypeSelectProps {
  onSelectType: (type: 'dinein' | 'takeout') => void
  onBack: () => void
}

export const OrderTypeSelect: React.FC<OrderTypeSelectProps> = ({
  onSelectType,
  onBack
}) => {
  // 처음 켠 안내 음성이 끊기지 않도록 자동 재생은 하지 않고, 도움말/다시 듣기용으로만 등록
  useScreenGuide(
    '매장에서 드실지, 포장하실지 선택해 주세요.',
    '매장에서 드시려면 매장에서 먹기, 가져가시려면 포장하기 버튼을 눌러 주세요.',
    { autoplay: false }
  )

  return (
    <div className="order-type-container">
      <Header showHelp />

      <div className="order-type-breadcrumb">
        <span className="breadcrumb-step">주문 시작</span>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-step active">이용 방법 선택</span>
      </div>

      <div className="order-type-content">
        <h2 className="order-type-title">어디에서 드시겠어요?</h2>
        <p className="order-type-subtitle">원하는 이용 방법을 눌러주세요.</p>

        <div className="order-type-cards">
          <button
            className="order-type-card dine-in"
            onClick={() => onSelectType('dinein')}
          >
            <div className="card-number">01 DINE IN</div>
            <div className="card-title">매장에서 먹기</div>
            <div className="card-description">매장 안에서 편하게 드세요</div>
          </button>

          <button
            className="order-type-card takeout"
            onClick={() => onSelectType('takeout')}
          >
            <div className="card-number">02 TAKE OUT</div>
            <div className="card-title">포장하기</div>
            <div className="card-description">가지고 가실 수 있도록 포장해 드릴게요</div>
          </button>
        </div>
      </div>

      <div className="order-type-footer">
        <Button variant="secondary" onClick={onBack}>
          시작 화면으로
        </Button>
      </div>
    </div>
  )
}
