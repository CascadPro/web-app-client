import { useEffect } from "react"

const ATTR = "data-scroll-locked"

let lockCount = 0
let appliedPadding = false
let originalPaddingRight = ""

const lockBody = () => {
	if (lockCount++ !== 0) return

	const body = document.body

	const width = window.innerWidth - document.documentElement.clientWidth

	if (width > 0) {
		originalPaddingRight = body.style.paddingRight
		body.style.paddingRight = `${width}px`
		appliedPadding = true
	}

	body.setAttribute(ATTR, "")
}

const unlockBody = () => {
	if (lockCount === 0 || --lockCount !== 0) return

	const body = document.body

	body.removeAttribute(ATTR)

	if (appliedPadding) {
		body.style.paddingRight = originalPaddingRight
		appliedPadding = false
	}
}

export const useScrollLocked = (enabled: boolean) => {
	useEffect(() => {
		if (!enabled) return

		lockBody()

		return unlockBody
	}, [enabled])
}
