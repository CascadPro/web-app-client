import { useEffect, useMemo, useRef, useState } from "react"

import { useLatest } from "@/libs/hooks"

import { CLOSE_BUTTON_ATTR } from "../config"
import { type ModalContentRegistry, useModalContext } from "../context"
import type { ModalInitialFocus } from "../types"
import {
	createFocusableCache,
	getFocusableElements,
	shakeElement
} from "../utils"

interface Labels {
	title: boolean
	description: boolean
}

const focusInitial = (
	content: HTMLElement,
	mode: Exclude<ModalInitialFocus, "none">
) => {
	let target: HTMLElement

	if (mode === "first") {
		const [first] = getFocusableElements(content)

		target = first && !first.hasAttribute(CLOSE_BUTTON_ATTR) ? first : content
	} else if (mode === "content") {
		target = content
	} else {
		target = mode.current ?? content
	}

	target.focus({ preventScroll: true })
}

export const useModalContent = () => {
	const { trapFocus, initialFocus, isTop, subscribeBlocked, reducedMotion } =
		useModalContext()

	const contentRef = useRef<HTMLDivElement>(null)
	const initialFocusRef = useLatest(initialFocus)

	const [labels, setLabels] = useState<Labels>({
		title: false,
		description: false
	})

	const registry = useMemo<ModalContentRegistry>(
		() => ({
			registerTitle: () => {
				setLabels(prev => (prev.title ? prev : { ...prev, title: true }))

				return () => setLabels(prev => ({ ...prev, title: false }))
			},
			registerDescription: () => {
				setLabels(prev =>
					prev.description ? prev : { ...prev, description: true }
				)

				return () => setLabels(prev => ({ ...prev, description: false }))
			}
		}),
		[]
	)

	useEffect(() => {
		const content = contentRef.current
		const mode = initialFocusRef.current

		if (!content || mode === "none") return

		if (content.contains(document.activeElement)) return

		focusInitial(content, mode)
	}, [initialFocusRef])

	useEffect(() => {
		if (!trapFocus) return

		const content = contentRef.current

		if (!content) return

		const cache = createFocusableCache(content)

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key !== "Tab" || event.defaultPrevented || !isTop()) return

			const active = document.activeElement
			const inside = content.contains(active)

			if (!inside && active && active !== document.body) return

			const focusable = cache.get()
			const first = focusable[0]
			const last = focusable.at(-1)

			if (!first || !last) {
				event.preventDefault()
				content.focus({ preventScroll: true })

				return
			}

			if (!inside) {
				event.preventDefault()
				;(event.shiftKey ? last : first).focus()

				return
			}

			if (event.shiftKey && (active === first || active === content)) {
				event.preventDefault()
				last.focus()
			} else if (!event.shiftKey && active === last) {
				event.preventDefault()
				first.focus()
			}
		}

		document.addEventListener("keydown", handleKeyDown)

		return () => {
			document.removeEventListener("keydown", handleKeyDown)
			cache.destroy()
		}
	}, [trapFocus, isTop])

	useEffect(() => {
		if (reducedMotion) return

		return subscribeBlocked(() => shakeElement(contentRef.current))
	}, [subscribeBlocked, reducedMotion])

	return { contentRef, labels, registry }
}
