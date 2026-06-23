import { useEffect, useState } from 'react'

export default function ScoreCircle({ score = 0, size = 160, strokeWidth = 12 }) {
  const [offset, setOffset] = useState(0)
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI

  useEffect(() => {
    // Animate from 0 to the target percentage
    const progressOffset = circumference - (score / 100) * circumference
    const timer = setTimeout(() => {
      setOffset(progressOffset)
    }, 150)
    return () => clearTimeout(timer)
  }, [score, circumference])

  // Performance-based colors
  const getColor = (pct) => {
    if (pct >= 70) return 'stroke-emerald-500'
    if (pct >= 50) return 'stroke-amber-500'
    return 'stroke-red-500'
  };

  const getTextColor = (pct) => {
    if (pct >= 70) return 'text-emerald-600'
    if (pct >= 50) return 'text-amber-600'
    return 'text-red-600'
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="transform -rotate-90" width={size} height={size}>
          {/* Background Track */}
          <circle
            className="stroke-slate-100"
            fill="transparent"
            strokeWidth={strokeWidth}
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
          {/* Animated Progress Circle */}
          <circle
            className={`transition-all duration-1000 ease-out ${getColor(score)}`}
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset === 0 ? circumference : offset}
            strokeLinecap="round"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
        </svg>

        {/* Center Percentage Display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-4xl font-extrabold font-display leading-none ${getTextColor(score)}`}>
            {Math.round(score)}%
          </span>
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mt-1">
            Score
          </span>
        </div>
      </div>
    </div>
  )
}
