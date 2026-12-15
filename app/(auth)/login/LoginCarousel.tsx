'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'

const slides: { src: string; caption: string; position?: string }[] = [
  { src: '/carrusel/foto1.jpg', caption: 'Nuestro templo' },
  { src: '/carrusel/foto6.jpg', caption: 'Diciembre 2026' },
  { src: '/carrusel/foto3.jpg', caption: 'Culto de alabanza' },
  { src: '/carrusel/foto8.jpg', caption: 'Comunidad' },
  { src: '/carrusel/foto4.jpg', caption: 'Comunidad', position: '10% center' },
  { src: '/carrusel/foto5.jpg', caption: 'Adoración' },
  { src: '/carrusel/foto10.jpg', caption: 'Servicio' },
]

export function LoginCarousel() {
  const [cur, setCur] = useState(0)
  const [captionKey, setCaptionKey] = useState(0)

  const go = useCallback((n: number) => {
    setCur(n)
    setCaptionKey(k => k + 1)
  }, [])

  useEffect(() => {
    const t = setInterval(() => go((cur + 1) % slides.length), 4500)
    return () => clearInterval(t)
  }, [cur, go])

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0a0a0f]">

      {/* Slides con filtro fotográfico editorial */}
      {slides.map((s, i) => (
        <div
          key={s.src}
          className="absolute inset-0 transition-opacity duration-[2000ms] ease-in-out"
          style={{ opacity: i === cur ? 1 : 0 }}
        >
          <Image
            src={s.src}
            alt={s.caption}
            fill
            className="object-cover"
            priority={i === 0}
            sizes="60vw"
            style={{ filter: 'brightness(0.52) saturate(0.55) contrast(1.1)', objectPosition: s.position ?? 'center' }}
          />
        </div>
      ))}

      {/* Overlay con gradiente de profundidad */}
      <div
        className="absolute inset-0 z-10 pointer-events-none"
        style={{
          background: [
            'linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, transparent 25%, transparent 60%, rgba(0,0,0,0.75) 100%)',
            'linear-gradient(to right, transparent 75%, rgba(0,0,0,0.3) 100%)',
          ].join(', '),
        }}
      />

      {/* Logo + nombre — esquina superior izquierda */}
      <div className="absolute top-8 left-8 z-20 flex items-center gap-3">
        <LogoMark size={34} />
        <div>
          <p className="text-white text-[13px] font-medium tracking-wide leading-none">Casa Filadelfia</p>
          <p className="text-white/40 text-[9px] tracking-[0.22em] uppercase mt-1">Osorno · Chile</p>
        </div>
      </div>

      {/* Caption + dots — esquina inferior izquierda */}
      <div className="absolute bottom-8 left-8 z-20">
        <p
          key={captionKey}
          className="text-white/50 text-[9px] tracking-[0.25em] uppercase mb-3 animate-caption-in"
        >
          {slides[cur].caption}
        </p>
        <div className="flex gap-1.5 items-center">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => go(i)}
              aria-label={`Ir a imagen ${i + 1}`}
              className="rounded-full transition-all duration-500 cursor-pointer"
              style={{
                height: '2px',
                width: i === cur ? 24 : 8,
                background: i === cur ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.22)',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function LogoMark({ size = 34 }: { size?: number }) {
  const r = size / 2
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <circle cx={r} cy={r} r={r} fill="white" fillOpacity="0.92" />
      <text
        x={r}
        y={r + r * 0.33}
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontSize={r * 0.86}
        fontStyle="italic"
        fill="#0d0d12"
      >
        f
      </text>
    </svg>
  )
}
