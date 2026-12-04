import type { TargetAndTransition, Transition, Variants } from "motion/react"

import { DURATION, EASE_OUT, INSTANT, SPRING } from "@/libs/motion"

import type { ModalAnimation } from "./types"

/* ---------------- Фокус ---------------- */

const FOCUSABLE_SELECTOR = [
	"a[href]",
	"button:not([disabled])",
	"textarea:not([disabled])",
	"input:not([disabled]):not([type='hidden'])",
	"select:not([disabled])",
	"summary",
	"[contenteditable='true']",
	"[tabindex]:not([tabindex='-1'])"
].join(",")

const isVisible = (element: HTMLElement) =>
	element.getClientRects().length > 0 &&
	getComputedStyle(element).visibility !== "hidden"

export function getFocusableElements(container: HTMLElement): HTMLElement[] {
	return Array.from(
		container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
	).filter(
		element =>
			!element.hasAttribute("disabled") &&
			element.getAttribute("aria-hidden") !== "true" &&
			!element.closest("[inert]") &&
			isVisible(element)
	)
}

export interface FocusableCache {
	get: () => HTMLElement[]
	destroy: () => void
}

/**
 * Кэш списка фокусируемых элементов. Пересчитывается лениво (на Tab) и только
 * после изменений DOM, а не на каждое нажатие — это убирает лишние layout-чтения.
 * style/class намеренно не отслеживаются: motion меняет их каждый кадр.
 */
export function createFocusableCache(container: HTMLElement): FocusableCache {
	let cache: HTMLElement[] | null = null

	const observer = new MutationObserver(() => {
		cache = null
	})

	observer.observe(container, {
		childList: true,
		subtree: true,
		attributes: true,
		attributeFilter: [
			"disabled",
			"tabindex",
			"hidden",
			"aria-hidden",
			"inert",
			"href",
			"contenteditable"
		]
	})

	return {
		get: () => {
			cache ??= getFocusableElements(container)

			return cache
		},
		destroy: () => {
			observer.disconnect()
			cache = null
		}
	}
}

/** Встряска через WAAPI и свойство `translate` — не конфликтует с transform от motion */
export function shakeElement(element: HTMLElement | null) {
	if (!element || typeof element.animate !== "function") return

	element.animate(
		[
			{ translate: "0 0" },
			{ translate: "-8px 0" },
			{ translate: "8px 0" },
			{ translate: "-5px 0" },
			{ translate: "5px 0" },
			{ translate: "0 0" }
		],
		{ duration: 360, easing: "ease-in-out" }
	)
}

/* ---------------- Анимации (кэшируются) ---------------- */

type Preset = Record<"hidden" | "visible" | "exit", TargetAndTransition>

const PRESETS: Record<Exclude<ModalAnimation, "none">, Preset> = {
	scale: {
		hidden: { opacity: 0, scale: 0.96, y: 16 },
		visible: { opacity: 1, scale: 1, y: 0 },
		exit: { opacity: 0, scale: 0.98, y: 8 }
	},
	zoom: {
		hidden: { opacity: 0, scale: 0.8 },
		visible: { opacity: 1, scale: 1 },
		exit: { opacity: 0, scale: 0.9 }
	},
	"slide-up": {
		hidden: { opacity: 0, y: 48 },
		visible: { opacity: 1, y: 0 },
		exit: { opacity: 0, y: 32 }
	},
	"slide-down": {
		hidden: { opacity: 0, y: -48 },
		visible: { opacity: 1, y: 0 },
		exit: { opacity: 0, y: -32 }
	},
	fade: {
		hidden: { opacity: 0 },
		visible: { opacity: 1 },
		exit: { opacity: 0 }
	}
}

const INSTANT_VARIANTS: Variants = {
	hidden: { opacity: 0 },
	visible: { opacity: 1, transition: INSTANT },
	exit: { opacity: 0, transition: INSTANT }
}

const STAGGER_DELAY = 0.04
const STAGGER_STEP = 0.04

export interface ContentMotionOptions {
	animation: ModalAnimation
	reducedMotion: boolean
	/** 1 — обычно, <1 — слабое устройство */
	motionScale: number
	stagger: boolean
}

const contentVariantsCache = new Map<string, Variants>()

export function getContentVariants({
	animation,
	reducedMotion,
	motionScale,
	stagger
}: ContentMotionOptions): Variants {
	if (reducedMotion || animation === "none") return INSTANT_VARIANTS

	const key = `${animation}|${motionScale}|${stagger ? 1 : 0}`
	const cached = contentVariantsCache.get(key)

	if (cached) return cached

	const preset = PRESETS[animation]
	const lite = motionScale < 1

	const visibleTransition: Transition = lite
		? { duration: DURATION.slow * motionScale, ease: EASE_OUT }
		: {
				...SPRING.modal,
				...(stagger
					? { delayChildren: STAGGER_DELAY, staggerChildren: STAGGER_STEP }
					: null)
			}

	const exitTransition: Transition = {
		duration: DURATION.base * motionScale,
		ease: EASE_OUT
	}

	const variants: Variants = {
		hidden: preset.hidden,
		visible: { ...preset.visible, transition: visibleTransition },
		exit: { ...preset.exit, transition: exitTransition }
	}

	contentVariantsCache.set(key, variants)

	return variants
}

/** Секции (Header/Body/Footer) и крестик — один и тот же объект на все модалки */
export const SECTION_VARIANTS: Variants = {
	hidden: { opacity: 0, y: 8 },
	visible: {
		opacity: 1,
		y: 0,
		transition: { duration: DURATION.base, ease: EASE_OUT }
	}
}

export const CLOSE_BUTTON_VARIANTS: Variants = {
	hidden: { opacity: 0, scale: 0.5, rotate: -90 },
	visible: {
		opacity: 1,
		scale: 1,
		rotate: 0,
		transition: { ...SPRING.snappy, delay: 0.08 }
	}
}

const backdropTransitionCache = new Map<number, Transition>()

export const getBackdropTransition = (
	reducedMotion: boolean,
	motionScale: number
): Transition => {
	if (reducedMotion) return INSTANT

	let transition = backdropTransitionCache.get(motionScale)

	if (!transition) {
		transition = { duration: DURATION.base * motionScale, ease: EASE_OUT }
		backdropTransitionCache.set(motionScale, transition)
	}

	return transition
}
