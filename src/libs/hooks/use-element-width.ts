import { useMotionValue } from "motion/react"
import type { RefObject } from "react"

import { useIsoLayoutEffect } from "./"

/** Ширина элемента как MotionValue — обновление без ре-рендеров */
export const useElementWidth = (ref: RefObject<HTMLElement | null>) => {
	const width = useMotionValue(0)

	useIsoLayoutEffect(() => {
		const el = ref.current
		if (!el) return

		width.set(el.offsetWidth)

		const ro = new ResizeObserver(entries => {
			const last = entries[entries.length - 1]
			if (last) width.set(last.contentRect.width)
		})

		ro.observe(el)

		return () => ro.disconnect()
	}, [ref, width])

	return width
}
