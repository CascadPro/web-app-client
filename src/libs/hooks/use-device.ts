import { useCallback, useSyncExternalStore } from "react"

const MOBILE_QUERY = "(max-width: 767px), (hover: none)"
const IOS_DETECTION_REGEX = /iPhone|iPad|iPod/i

function detectIOS(): boolean {
	return (
		IOS_DETECTION_REGEX.test(navigator.userAgent) ||
		(navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
	)
}

export const useIsMobile = (query: string = MOBILE_QUERY) => {
	const subscribe = useCallback(
		(callback: () => void) => {
			const mql = window.matchMedia(query)
			mql.addEventListener("change", callback)

			return () => mql.removeEventListener("change", callback)
		},
		[query]
	)

	return useSyncExternalStore(
		subscribe,
		() => window.matchMedia(query).matches,
		() => false
	)
}

const subscribeNoop = () => () => {}

export const useIsIOS = () => {
	return useSyncExternalStore(subscribeNoop, detectIOS, () => false)
}

export const useDevice = () => {
	const isMobile = useIsMobile()
	const isIOS = useIsIOS()

	return {
		isMobile,
		isIOS,
		isDesktop: !isMobile,
		isIOSMobile: isIOS && isMobile,
		isIOSDesktop: isIOS && !isMobile
	}
}
