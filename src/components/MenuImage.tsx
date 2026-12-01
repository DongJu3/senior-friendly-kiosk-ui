import React from 'react'
import { getMenuImage } from '../data/menuData'

// 부모 박스(고정 크기) 안에 이미지를 채워 넣는다. 이미지가 없으면 기존 자리 표시자 글자를 유지한다.
export const MenuImage: React.FC<{ name: string }> = ({ name }) => {
  const src = getMenuImage(name)
  if (!src) return <>BURGER</>
  return <img className="menu-img" src={src} alt={name} loading="lazy" />
}
