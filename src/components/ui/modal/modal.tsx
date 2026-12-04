"use client"

import { AnimatePresence } from "motion/react"
import { type ReactPortal, useCallback, useId, useMemo } from "react"
import { createPortal } from "react-dom"

import { useLatest } from "@/libs/hooks"
import { useMotionScale, useReduceMotion } from "@/libs/motion"
import { cn } from "@/libs/utils"

import { ModalBackdrop } from "./components/modal-backdrop"
import { ModalBody } from "./components/modal-body"
import { ModalClose } from "./components/modal-close"
import { ModalContent } from "./components/modal-content"
import { ModalDescription } from "./components/modal-description"
import { ModalFooter } from "./components/modal-footer"
import { ModalHeader } from "./components/modal-header"
import { ModalTitle } from "./components/modal-title"
import { PLACEMENT_CLASS } from "./config"
import { ModalContext, type ModalContextValue } from "./context"
import { useModal } from "./hooks/useModal"
import { usePortalTarget } from "./hooks/usePortalTarget"
import type { ModalProps } from "./types"
import { getContentVariants } from "./utils"

const ModalComponent = ({
	open,
	onOpenChange,
	children,
	size = "md",
	placement = "center",
	animation = "scale",
	backdrop = "default",
	role = "dialog",
	showCloseButton = true,
	closeButtonLabel = "Закрыть",
	dismissible = true,
	overlayInteractive = true,
	closeOnEscape = true,
	shakeOnBlocked = false,
	staggerContent = true,
	trapFocus = true,
	lockScroll = true,
	initialFocus = "first",
	restoreFocus = true,
	ariaLabel = "Диалоговое окно",
	id,
	className,
	backdropClassName,
	portalContainer,
	onEscapeKeyDown,
	onOverlayClick,
	onDismissBlocked,
	onOpenComplete,
	onCloseComplete
}: Readonly<ModalProps>): ReactPortal | null => {
	const reactId = useId()
	const baseId = id ?? `modal-${reactId}`

	const reducedMotion = useReduceMotion()
	const motionScale = useMotionScale()
	const portalTarget = usePortalTarget(portalContainer)

	const {
		requestClose,
		subscribeBlocked,
		isTop,
		handleBackdropPointerDown,
		handleBackdropClick
	} = useModal({
		open,
		onOpenChange,
		dismissible,
		overlayInteractive,
		closeOnEscape,
		shakeOnBlocked,
		lockScroll,
		restoreFocus,
		onEscapeKeyDown,
		onOverlayClick,
		onDismissBlocked
	})

	const onOpenCompleteRef = useLatest(onOpenComplete)
	const handleOpenComplete = useCallback(
		() => onOpenCompleteRef.current?.(),
		[onOpenCompleteRef]
	)

	const entranceAnimated =
		animation !== "none" && !reducedMotion && motionScale === 1

	const contentVariants = useMemo(
		() =>
			getContentVariants({
				animation,
				reducedMotion,
				motionScale,
				stagger: staggerContent
			}),
		[animation, reducedMotion, motionScale, staggerContent]
	)

	const contextValue = useMemo<ModalContextValue>(
		() => ({
			baseId,
			titleId: `${baseId}-title`,
			descriptionId: `${baseId}-description`,
			size,
			placement,
			role,
			ariaLabel,
			showCloseButton,
			closeButtonLabel,
			dismissible,
			trapFocus,
			initialFocus,
			reducedMotion,
			contentVariants,
			entranceAnimated,
			staggerSections: entranceAnimated && staggerContent,
			requestClose,
			subscribeBlocked,
			isTop,
			onOpenComplete: handleOpenComplete
		}),
		[
			baseId,
			size,
			placement,
			role,
			ariaLabel,
			showCloseButton,
			closeButtonLabel,
			dismissible,
			trapFocus,
			initialFocus,
			reducedMotion,
			contentVariants,
			entranceAnimated,
			staggerContent,
			requestClose,
			subscribeBlocked,
			isTop,
			handleOpenComplete
		]
	)

	if (!portalTarget) return null

	return createPortal(
		<AnimatePresence onExitComplete={onCloseComplete}>
			{open && (
				<div
					key="modal"
					data-modal-root=""
					className={cn("fixed inset-0 z-8888", className)}
				>
					<ModalBackdrop
						variant={backdrop}
						className={backdropClassName}
						reducedMotion={reducedMotion}
						motionScale={motionScale}
						onPointerDown={handleBackdropPointerDown}
						onClick={handleBackdropClick}
					/>

					<div
						className={cn(
							"pointer-events-none absolute inset-0 flex justify-center",
							PLACEMENT_CLASS[placement].wrapper
						)}
					>
						<ModalContext.Provider value={contextValue}>
							{children}
						</ModalContext.Provider>
					</div>
				</div>
			)}
		</AnimatePresence>,
		portalTarget
	)
}

export const Modal = Object.assign(ModalComponent, {
	Content: ModalContent,
	Header: ModalHeader,
	Title: ModalTitle,
	Description: ModalDescription,
	Body: ModalBody,
	Footer: ModalFooter,
	Close: ModalClose
})
