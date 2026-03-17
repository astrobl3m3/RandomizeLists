import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface SpotlightAnimationProps {
  isAnimating: boolean
  isRevealed: boolean
}

export function SpotlightAnimation({ isAnimating, isRevealed }: SpotlightAnimationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number | undefined>(undefined)
  const rotationRef = useRef<number>(0)
  const speedRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    const drawSpotlight = (angle: number, alpha: number, convergeFactor: number) => {
      const centerX = canvas.width / 2
      const centerY = canvas.height / 2
      const radius = Math.max(canvas.width, canvas.height)

      ctx.save()
      ctx.translate(centerX, centerY)
      ctx.rotate(angle)

      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 0.6)
      gradient.addColorStop(0, `rgba(180, 230, 255, ${alpha * 0.3 * convergeFactor})`)
      gradient.addColorStop(0.3, `rgba(120, 200, 255, ${alpha * 0.15 * convergeFactor})`)
      gradient.addColorStop(0.6, `rgba(80, 150, 255, ${alpha * 0.05 * convergeFactor})`)
      gradient.addColorStop(1, 'rgba(80, 150, 255, 0)')

      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.arc(0, 0, radius * 0.6, -Math.PI / 12, Math.PI / 12)
      ctx.closePath()
      ctx.fillStyle = gradient
      ctx.fill()

      ctx.restore()
    }

    const animate = () => {
      if (!ctx) return

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      if (isAnimating) {
        if (!isRevealed) {
          speedRef.current = Math.min(speedRef.current + 0.0008, 0.15)
        } else {
          speedRef.current = Math.max(speedRef.current - 0.003, 0)
        }
        rotationRef.current += speedRef.current
      } else if (isRevealed) {
        speedRef.current = Math.max(speedRef.current - 0.005, 0)
        rotationRef.current += speedRef.current
      }

      const convergeFactor = isRevealed ? Math.max(1 - speedRef.current * 10, 0.3) : 1

      const spotlights = [0, Math.PI * 0.4, Math.PI * 0.8, Math.PI * 1.2, Math.PI * 1.6]
      
      spotlights.forEach((baseAngle, i) => {
        const angle = baseAngle + rotationRef.current + (i * Math.PI * 0.1)
        const alpha = isAnimating || isRevealed ? 1 : 0.3
        drawSpotlight(angle, alpha, convergeFactor)
      })

      if (isRevealed && convergeFactor > 0.3) {
        const centerX = canvas.width / 2
        const centerY = canvas.height / 2
        const centerGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 200)
        centerGradient.addColorStop(0, 'rgba(180, 230, 255, 0.5)')
        centerGradient.addColorStop(0.5, 'rgba(120, 200, 255, 0.2)')
        centerGradient.addColorStop(1, 'rgba(80, 150, 255, 0)')
        
        ctx.fillStyle = centerGradient
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      }

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isAnimating, isRevealed])

  return (
    <motion.canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: isAnimating || isRevealed ? 1 : 0.3 }}
      transition={{ duration: 0.5 }}
    />
  )
}
