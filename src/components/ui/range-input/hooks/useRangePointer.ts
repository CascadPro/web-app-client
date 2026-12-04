import { type PointerEvent, type RefObject, useCallback, useRef } from "react"

import { useLatest } from "@/libs/hooks"

import { clamp, snapToStep, valueToPercent } from "../utils"

type Options = {
	/** Область, по которой считается позиция (от центра min до центра max thumb) */
	trackRef: RefObject<HTMLElement | null>
	/** Скрытый нативный input — получает фокус при нажатии */
	inputRef: RefObject<HTMLInputElement | null>
	value: number
	min: number
	max: number
	step: number
	disabled?: boolean
	onValueChange: (value: number) => void
	/** Мгновенное обновление визуала (progress.set), минуя React */
	onProgress: (pct: number) => void
	onDraggingChange: (dragging: boolean) => void
}

/**
 * Собственная обработка указателя с pointer capture:
 *  - работает по всей высоте hit-зоны, а не только по тонкому треку
 *  - drag не обрывается, когда курсор/палец ушёл за пределы компонента
 *  - не зависит от нативных особенностей thumb в разных браузерах
 *  - rect трека читается один раз на pointerdown, а не на каждый move
 */
export function useRangePointer(options: Options) {
	const latest = useLatest(options)
	const state = useRef({ pointerId: -1, left: 0, width: 0, last: 0 })

	const update = useCallback(
		(clientX: number) => {
			const { min, max, step, onValueChange, onProgress } = latest.current
			const s = state.current

			const ratio = s.width > 0 ? clamp((clientX - s.left) / s.width, 0, 1) : 0
			const next = snapToStep(min + ratio * (max - min), min, max, step)

			onProgress(valueToPercent(next, min, max))

			if (next !== s.last) {
				s.last = next
				onValueChange(next)
			}
		},
		[latest]
	)

	const end = useCallback(() => {
		if (state.current.pointerId === -1) return
		state.current.pointerId = -1
		latest.current.onDraggingChange(false)
	}, [latest])

	const onPointerDown = useCallback(
		(e: PointerEvent<HTMLElement>) => {
			const o = latest.current
			if (o.disabled) return
			if (e.pointerType === "mouse" && e.button !== 0) return

			const track = o.trackRef.current
			if (!track) return

			const rect = track.getBoundingClientRect()
			state.current = {
				pointerId: e.pointerId,
				left: rect.left,
				width: rect.width,
				last: o.value
			}

			e.currentTarget.setPointerCapture(e.pointerId)
			o.inputRef.current?.focus({ preventScroll: true })
			o.onDraggingChange(true)
			update(e.clientX)
		},
		[latest, update]
	)

	const onPointerMove = useCallback(
		(e: PointerEvent<HTMLElement>) => {
			if (e.pointerId === state.current.pointerId) update(e.clientX)
		},
		[update]
	)

	return {
		onPointerDown,
		onPointerMove,
		onPointerUp: end,
		onPointerCancel: end,
		onLostPointerCapture: end
	}
}
