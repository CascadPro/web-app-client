import { type FocusEvent, useCallback, useState } from "react"

/** true только при клавиатурном фокусе, не при клике мышью */
export function useFocusVisible() {
	const [focusVisible, setFocusVisible] = useState(false)

	const onFocus = useCallback((e: FocusEvent<HTMLElement>) => {
		setFocusVisible(e.currentTarget.matches(":focus-visible"))
	}, [])

	const onBlur = useCallback(() => setFocusVisible(false), [])

	return { focusVisible, onFocus, onBlur }
}
