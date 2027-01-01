'use client'

import React from 'react'

interface BrandLogoProps {
  size?: number
  variant?: 'badge' | 'hero'
  alt?: string
}

export default function BrandLogo({
  size = 42,
  variant = 'badge',
  alt = 'Zero Entertainment Logo',
}: BrandLogoProps) {
  if (variant === 'hero') {
    return (
      <div
        style={{
          position: 'relative',
          width: size,
          height: size,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Outer ambient halo */}
        <div
          style={{
            position: 'absolute',
            inset: -18,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(26,111,255,0.34) 0%, rgba(10,61,158,0.12) 55%, transparent 72%)',
            filter: 'blur(12px)',
            pointerEvents: 'none',
          }}
        />
        {/* Subtle orbital ring */}
        <div
          style={{
            position: 'absolute',
            inset: -6,
            borderRadius: '50%',
            border: '1px solid rgba(106, 168, 255, 0.35)',
            boxShadow: 'inset 0 0 24px rgba(26, 111, 255, 0.25)',
            pointerEvents: 'none',
          }}
        />
        {/* Circular medallion */}
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            overflow: 'hidden',
            border: '2.5px solid rgba(56, 133, 255, 0.72)',
            background: '#050d1a',
            boxShadow:
              '0 18px 50px rgba(0, 0, 0, 0.6), 0 0 38px rgba(26, 111, 255, 0.45), inset 0 0 12px rgba(5, 13, 26, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img
            src="/zero-logo.jpg"
            alt={alt}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: 'scale(1.34)',
              display: 'block',
            }}
          />
        </div>
      </div>
    )
  }

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        overflow: 'hidden',
        flexShrink: 0,
        border: '2px solid rgba(56, 133, 255, 0.65)',
        background: '#050d1a',
        boxShadow: '0 0 18px rgba(26, 111, 255, 0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <img
        src="/zero-logo.jpg"
        alt={alt}
        width={size}
        height={size}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: 'scale(1.36)',
          display: 'block',
        }}
      />
    </div>
  )
}
