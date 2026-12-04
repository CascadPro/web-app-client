import { AnimatePresence, m } from "motion/react"
import { memo, type ReactNode } from "react"

import { DURATION, EASE_OUT, INSTANT, SPRING_SOFT } from "@/libs/motion"

type Props = {
	visible: boolean
	reduceMotion: boolean
	children: ReactNode
}

export const RangeBubble = memo(function RangeBubble({
	visible,
	reduceMotion,
	children
}: Props) {
	return (
		<span className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2">
			<AnimatePresence>
				{visible && (
					<m.span
						key="bubble"
						initial={{ opacity: 0, y: 6, scale: 0.85 }}
						animate={{
							opacity: 1,
							y: 0,
							scale: 1,
							transition: reduceMotion ? INSTANT : SPRING_SOFT
						}}
						exit={{
							opacity: 0,
							y: 4,
							scale: 0.9,
							transition: reduceMotion
								? INSTANT
								: { duration: DURATION.base, ease: EASE_OUT }
						}}
						className="glass-highlight glass-thick scrim border-primary/20 text-primary block rounded-lg border px-2 py-1 text-xs font-medium whitespace-nowrap tabular-nums shadow-md"
					>
						{children}
					</m.span>
				)}
			</AnimatePresence>
		</span>
	)
})
