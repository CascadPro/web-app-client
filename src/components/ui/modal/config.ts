import type { ModalBackdropVariant, ModalPlacement, ModalSize } from "./types"

export const SIZE_CLASS: Record<ModalSize, string> = {
	sm: "sm:max-w-sm",
	md: "sm:max-w-lg",
	lg: "sm:max-w-2xl",
	xl: "sm:max-w-4xl",
	full: "h-dvh max-w-none rounded-none sm:max-w-none sm:rounded-none"
}

export const PLACEMENT_CLASS: Record<
	ModalPlacement,
	{ wrapper: string; content: string }
> = {
	center: { wrapper: "items-center", content: "" },
	top: {
		wrapper: "items-start p-3 sm:pt-[10dvh]",
		content: "max-h-[calc(100dvh-1.5rem)] sm:max-h-[80dvh]"
	},
	bottom: {
		wrapper: "items-end p-3",
		content: "max-h-[calc(100dvh-1.5rem)]"
	}
}

export const BACKDROP_CLASS: Record<ModalBackdropVariant, string> = {
	default: "scrim",
	blur: "scrim backdrop-blur-sm",
	strong: "scrim-strong",
	transparent: "bg-transparent"
}

export const CONTENT_BASE_CLASS =
	"pointer-events-auto relative flex max-h-dvh w-full flex-col overflow-hidden bg-surface text-on-surface rounded-2xl shadow-2xl outline-none sm:rounded-2xl"

export const CLOSE_BUTTON_ATTR = "data-modal-close"
