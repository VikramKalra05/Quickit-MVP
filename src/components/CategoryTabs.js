'use client'
import { useRouter, useSearchParams } from 'next/navigation'

const CATEGORIES = [
  { key: 'all', label: 'ALL', icon: '⬡' },
  { key: 'grocery', label: 'GROCERY', icon: '🛒' },
  { key: 'electronics', label: 'ELECTRONICS', icon: '⚡' },
  { key: 'clothing', label: 'CLOTHING', icon: '👕' },
  { key: 'pharmacy', label: 'PHARMACY', icon: '💊' },
  { key: 'food', label: 'FOOD', icon: '🍕' },
]

export default function CategoryTabs({ active = 'all', onChange }) {
  return (
    <div className="category-tabs" id="category-tabs">
      {CATEGORIES.map((cat) => (
        <button
          key={cat.key}
          onClick={() => onChange && onChange(cat.key)}
          className={`category-tab ${active === cat.key ? 'category-tab--active' : ''}`}
          id={`category-tab-${cat.key}`}
        >
          <span className="category-tab__icon">{cat.icon}</span>
          <span className="category-tab__label">{cat.label}</span>
        </button>
      ))}
    </div>
  )
}
