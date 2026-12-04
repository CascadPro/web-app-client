import type { Variants } from "motion/react"
import { createContext, useCallback, useContext } from "react"

import type {
	ModalCloseReason,
	ModalInitialFocus,
	ModalPlacement,
	ModalRole,
	ModalSize
} from "./types"

export interface ModalContextValue {
	baseId: string
	titleId: string
	descriptionId: string
	size: ModalSize
	placement: ModalPlacement
	role: ModalRole
	ariaLabel: string
	showCloseButton: boolean
	closeButtonLabel: string
	dismissible: boolean
	trapFocus: boolean
	initialFocus: ModalInitialFocus
	reducedMotion: boolean
	contentVariants: Variants
	/** Играть ли «входные» анимации крестика (выкл. при reduced motion / слабом устройстве) */
	entranceAnimated: boolean
	/** Анимировать ли секции по очереди */
	staggerSections: boolean
	requestClose: (reason: ModalCloseReason) => void
	subscribeBlocked: (listener: () => void) => () => void
	isTop: () => boolean
	onOpenComplete: () => void
}

export const ModalContext = createContext<ModalContextValue | null>(null)

export const useModalContext = (): ModalContextValue => {
	const context = useContext(ModalContext)

	if (!context) {
		throw new Error("Modal.* must be in a parent component <Modal>")
	}

	return context
}

export const useModalClose = () => {
	const { requestClose } = useModalContext()

	return useCallback(() => requestClose("close-button"), [requestClose])
}

export interface ModalContentRegistry {
	registerTitle: () => () => void
	registerDescription: () => () => void
}

const noopRegister = () => () => {}

export const ModalContentContext = createContext<ModalContentRegistry>({
	registerTitle: noopRegister,
	registerDescription: noopRegister
})
