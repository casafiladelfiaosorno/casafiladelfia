'use client'

import { useEffect, useRef } from 'react'
import QRCode from 'qrcode'

interface Props {
  url: string
}

export function QrDisplay({ url }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (canvasRef.current && url) {
      QRCode.toCanvas(canvasRef.current, url, { margin: 2, width: 240, errorCorrectionLevel: 'M' })
    }
  }, [url])

  return (
    <div className="flex flex-col items-center gap-3">
      <canvas ref={canvasRef} style={{ width: 240, height: 240 }} />
      <p className="text-xs text-gray-400 break-all text-center max-w-xs">{url}</p>
    </div>
  )
}
