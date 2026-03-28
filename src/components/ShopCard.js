import Link from 'next/link'

const CATEGORY_ICONS = {
  grocery: '🛒',
  electronics: '⚡',
  clothing: '👕',
  pharmacy: '💊',
  food: '🍕',
}

export default function ShopCard({ shop }) {
  const icon = CATEGORY_ICONS[shop.category] || '🏪'

  return (
    <Link href={`/shop/${shop.id}`} className="shop-card" id={`shop-card-${shop.id}`}>
      <div className="shop-card__icon-wrap">
        <span className="shop-card__icon">{icon}</span>
      </div>
      <div className="shop-card__body">
        <h3 className="shop-card__name">{shop.name}</h3>
        <p className="shop-card__area">{shop.area || 'Local Area'}</p>
        <span className="shop-card__category">{shop.category}</span>
      </div>
      <div className="shop-card__glow shop-card__glow--tl" />
      <div className="shop-card__glow shop-card__glow--br" />
    </Link>
  )
}
