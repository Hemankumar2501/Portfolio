import { motion, useScroll, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'
import { useRef } from 'react'
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion'

interface WordProps {
  word: string
  progress: MotionValue<number>
  start: number
  end: number
}

function RevealWord({ word, progress, start, end }: WordProps) {
  const opacity = useTransform(progress, [start, end], [0.28, 1])
  return (
    <motion.span style={{ opacity }} className="inline-block mr-[0.26em]">
      {word}
    </motion.span>
  )
}

interface WordRevealProps {
  text: string
  className?: string
}

export function WordReveal({ text, className = '' }: WordRevealProps) {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduced = usePrefersReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.85', 'end 0.58'],
  })

  const words = text.split(' ')

  return (
    <p ref={ref} className={className}>
      <span className={reduced ? '' : 'sr-only'}>{text}</span>
      {!reduced ? (
        <span aria-hidden="true">
          {words.map((word, index) => {
            const start = index / words.length
            const end = Math.min(1, (index + 1) / words.length + 0.08)
            return (
              <RevealWord
                key={`${index}-${word}`}
                word={word}
                progress={scrollYProgress}
                start={start}
                end={end}
              />
            )
          })}
        </span>
      ) : null}
    </p>
  )
}
