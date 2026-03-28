'use client'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Suspense } from 'react'

function OrderSuccessContent() {
  const params = useSearchParams()
  const id = params.get('id')
  const address = params.get('address')

  return (
    <div className="page page--center">
      <div className="success-icon">✓</div>
      <h1 className="success-id">Order #{id} placed!</h1>
      <p className="success-msg">
        We&apos;ll call you to confirm delivery. Payment on delivery.
      </p>

      {address && (
        <div className="success-address" id="delivery-address">
          <p className="success-address__label">📍 DELIVERING TO</p>
          <p className="success-address__text">{address}</p>
        </div>
      )}

      <Link href="/" className="success-link" id="success-home-link">
        ← BACK TO HOME
      </Link>
    </div>
  )
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="page page--center">
          <div className="success-icon">⏳</div>
          <p className="success-msg">Loading...</p>
        </div>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  )
}
