import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

export const usePortalTarget = (container?: HTMLElement | null) =>
	useSyncExternalStore(
		subscribe,
		() => container ?? document.body,
		() => null
	)
