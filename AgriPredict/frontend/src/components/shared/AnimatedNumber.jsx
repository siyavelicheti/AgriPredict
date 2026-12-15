import React, { useEffect, useState } from 'react'

/**
 * AnimatedNumber
 * Smoothly interpolates from 0 to target value with tabular numbers
 */
export default function AnimatedNumber({
  value,
  duration = 800,
  prefix = '',
  suffix = '',
  decimals = 0,
  className = '',
}) {
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    let startTimestamp = null
    const target = typeof value === 'number' ? value : parseFloat(value) || 0

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp
      const progress = Math.min((timestamp - startTimestamp) / duration, 1)
      // Ease-out cubic formula
      const easeProgress = 1 - Math.pow(1 - progress, 3)
      setDisplayValue(easeProgress * target)

      if (progress < 1) {
        window.requestAnimationFrame(step)
      } else {
        setDisplayValue(target)
      }
    }

    const animFrame = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(animFrame)
  }, [value, duration])

  return (
    <span className={`tabular-nums font-mono ${className}`}>
      {prefix}
      {displayValue.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  )
}
