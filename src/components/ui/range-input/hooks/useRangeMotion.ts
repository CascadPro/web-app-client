import { animate, useMotionValue, useTransform } from "motion/react"
import { type RefObject, useEffect } from "react"

import { useElementWidth } from "@/libs/hooks"
import { SPRING } from "@/libs/motion"

interface Options {
	pct: number
	dragging: boolean
	reduceMotion: boolean
	trackRef: RefObject<HTMLElement | null>
}

/**
 * Вся анимация позиции живёт в MotionValue:
 *  - progress (0..100) — источник правды для визуала
 *  - x       — смещение thumb в px (transform, без layout)
 *  - scaleX  — заливка трека (transform, без layout)
 *
 * Во время drag progress выставляет useRangePointer напрямую,
 * минуя React. Пружина включается только вне drag (клавиатура,
 * внешнее изменение value).
 */
export const useRangeMotion = ({
	pct,
	dragging,
	reduceMotion,
	trackRef
}: Options) => {
	const progress = useMotionValue(pct)
	const trackWidth = useElementWidth(trackRef)

	const x = useTransform(
		[progress, trackWidth],
		(v: number[]) => (v[0] / 100) * v[1]
	)
	const scaleX = useTransform(progress, p => p / 100)

	useEffect(() => {
		// Важно: во время drag НЕ трогаем progress — он уже впереди state,
		// и запись устаревшего pct дала бы откат назад.
		if (dragging) return

		if (reduceMotion) {
			progress.set(pct)
			return
		}
		const controls = animate(progress, pct as any, SPRING)
		return () => controls.stop()
	}, [pct, dragging, reduceMotion, progress])

	return { progress, x, scaleX }
}
