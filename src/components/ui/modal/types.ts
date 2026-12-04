import type { MouseEvent, ReactNode, RefObject } from "react"

export type ModalSize = "sm" | "md" | "lg" | "xl" | "full"

export type ModalPlacement = "center" | "top" | "bottom"

export type ModalAnimation =
	"scale" | "zoom" | "slide-up" | "slide-down" | "fade" | "none"

export type ModalBackdropVariant = "default" | "blur" | "strong" | "transparent"

export type ModalRole = "dialog" | "alertdialog"

export type ModalCloseReason = "escape" | "overlay" | "close-button"

export type ModalInitialFocus =
	"first" | "content" | "none" | RefObject<HTMLElement | null>

export interface ModalProps {
	open: boolean
	/** Второй аргумент — причина закрытия (для обычных setState-хендлеров игнорируется) */
	onOpenChange: (open: boolean, reason?: ModalCloseReason) => void
	children: ReactNode

	/** Ширина окна на ≥sm экранах. По умолчанию "md" */
	size?: ModalSize
	/** Вертикальное положение. По умолчанию "center" */
	placement?: ModalPlacement
	/** Анимация появления/скрытия. По умолчанию "scale" */
	animation?: ModalAnimation
	/** Вид подложки. По умолчанию "default" */
	backdrop?: ModalBackdropVariant
	/** "alertdialog" — для критичных подтверждений */
	role?: ModalRole

	/** Показывать кнопку-крестик. По умолчанию true */
	showCloseButton?: boolean
	closeButtonLabel?: string

	/**
	 * false — закрыть нельзя ничем (Escape, оверлей, крестик, Modal.Close).
	 * Удобно на время сохранения/удаления.
	 */
	dismissible?: boolean
	/** Закрытие по клику на подложку. По умолчанию true */
	overlayInteractive?: boolean
	/** Закрытие по Escape. По умолчанию true */
	closeOnEscape?: boolean
	/** Встряхивать окно при попытке закрыть то, что закрыть нельзя */
	shakeOnBlocked?: boolean
	/** Плавное поочерёдное появление Header/Body/Footer. По умолчанию true */
	staggerContent?: boolean

	/** Удерживать Tab внутри окна. По умолчанию true */
	trapFocus?: boolean
	/** Блокировать прокрутку страницы. По умолчанию true */
	lockScroll?: boolean
	/** Куда ставить фокус при открытии. По умолчанию "first" */
	initialFocus?: ModalInitialFocus
	/** Вернуть фокус после закрытия: true — на прежний элемент, ref — на указанный */
	restoreFocus?: boolean | RefObject<HTMLElement | null>

	/** Название окна, если внутри нет Modal.Title */
	ariaLabel?: string
	id?: string
	/** Класс корневого слоя */
	className?: string
	backdropClassName?: string
	/** Куда монтировать. По умолчанию document.body */
	portalContainer?: HTMLElement | null

	/** Вызовите event.preventDefault(), чтобы отменить закрытие */
	onEscapeKeyDown?: (event: KeyboardEvent) => void
	/** Вызовите event.preventDefault(), чтобы отменить закрытие */
	onOverlayClick?: (event: MouseEvent<HTMLDivElement>) => void
	onDismissBlocked?: (reason: ModalCloseReason) => void
	onOpenComplete?: () => void
	onCloseComplete?: () => void
}

export interface ModalSectionProps {
	children: ReactNode
	className?: string
}
