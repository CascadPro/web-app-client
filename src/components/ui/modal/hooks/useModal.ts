import {
	type MouseEvent,
	type PointerEvent,
	useCallback,
	useEffect,
	useRef,
	useState
} from "react"

import { useIsoLayoutEffect, useLatest, useScrollLocked } from "@/libs/hooks"

import { isTopModal, pushModal } from "../modal-stack"
import type { ModalCloseReason, ModalProps } from "../types"

type Options = Pick<
	ModalProps,
	| "open"
	| "onOpenChange"
	| "dismissible"
	| "overlayInteractive"
	| "closeOnEscape"
	| "shakeOnBlocked"
	| "lockScroll"
	| "restoreFocus"
	| "onEscapeKeyDown"
	| "onOverlayClick"
	| "onDismissBlocked"
>

export const useModal = ({
	open,
	onOpenChange,
	dismissible = true,
	overlayInteractive = true,
	closeOnEscape = true,
	shakeOnBlocked = false,
	lockScroll = true,
	restoreFocus = true,
	onEscapeKeyDown,
	onOverlayClick,
	onDismissBlocked
}: Options) => {
	const latest = useLatest({
		onOpenChange,
		dismissible,
		overlayInteractive,
		closeOnEscape,
		shakeOnBlocked,
		restoreFocus,
		onEscapeKeyDown,
		onOverlayClick,
		onDismissBlocked
	})

	const [token] = useState(() => Symbol("modal"))
	const [blockedListeners] = useState(() => new Set<() => void>())

	const previousFocusRef = useRef<HTMLElement | null>(null)
	const pointerDownOnBackdrop = useRef(false)

	const notifyBlocked = useCallback(
		(reason: ModalCloseReason) => {
			const { shakeOnBlocked: shake, onDismissBlocked: callback } =
				latest.current

			callback?.(reason)

			if (shake) blockedListeners.forEach(listener => listener())
		},
		[latest, blockedListeners]
	)

	const requestClose = useCallback(
		(reason: ModalCloseReason) => {
			if (!latest.current.dismissible) {
				notifyBlocked(reason)

				return
			}

			latest.current.onOpenChange(false, reason)
		},
		[latest, notifyBlocked]
	)

	const subscribeBlocked = useCallback(
		(listener: () => void) => {
			blockedListeners.add(listener)

			return () => {
				blockedListeners.delete(listener)
			}
		},
		[blockedListeners]
	)

	const isTop = useCallback(() => isTopModal(token), [token])

	useIsoLayoutEffect(() => {
		if (!open) return

		const active = document.activeElement

		previousFocusRef.current =
			active instanceof HTMLElement && active !== document.body ? active : null
	}, [open])

	useIsoLayoutEffect(() => {
		if (!open) return

		return pushModal(token)
	}, [open, token])

	useScrollLocked(open && lockScroll)

	useEffect(() => {
		if (!open) return

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key !== "Escape" || event.defaultPrevented) return
			if (event.isComposing || !isTopModal(token)) return

			const options = latest.current

			if (!options.closeOnEscape) return

			options.onEscapeKeyDown?.(event)

			if (event.defaultPrevented) return

			event.preventDefault()
			event.stopPropagation()

			requestClose("escape")
		}

		window.addEventListener("keydown", handleKeyDown, true)

		return () => window.removeEventListener("keydown", handleKeyDown, true)
	}, [open, token, latest, requestClose])

	useEffect(() => {
		if (!open) return

		return () => {
			const restore = latest.current.restoreFocus

			if (restore === false) return

			const target =
				restore === true ? previousFocusRef.current : restore.current

			previousFocusRef.current = null

			if (target?.isConnected) target.focus({ preventScroll: true })
		}
	}, [open, latest])

	const handleBackdropPointerDown = useCallback(
		(event: PointerEvent<HTMLDivElement>) => {
			pointerDownOnBackdrop.current = event.target === event.currentTarget
		},
		[]
	)

	const handleBackdropClick = useCallback(
		(event: MouseEvent<HTMLDivElement>) => {
			const startedOnBackdrop = pointerDownOnBackdrop.current

			pointerDownOnBackdrop.current = false

			if (!startedOnBackdrop || event.target !== event.currentTarget) return

			const options = latest.current

			options.onOverlayClick?.(event)

			if (event.defaultPrevented) return

			if (!options.overlayInteractive) {
				notifyBlocked("overlay")

				return
			}

			requestClose("overlay")
		},
		[latest, notifyBlocked, requestClose]
	)

	return {
		requestClose,
		subscribeBlocked,
		isTop,
		handleBackdropPointerDown,
		handleBackdropClick
	}
}
