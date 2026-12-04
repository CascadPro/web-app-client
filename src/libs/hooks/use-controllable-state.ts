import { useCallback, useState } from "react"

import { useLatest } from "./"

type Options<T> = {
	value: T | undefined
	defaultValue: T
	onChange?: (value: T) => void
}

/** controlled / uncontrolled в одном хуке. setValue имеет стабильную ссылку. */
export function useControllableState<T>({
	value,
	defaultValue,
	onChange
}: Options<T>) {
	const [inner, setInner] = useState(defaultValue)
	const isControlled = value !== undefined
	const current = isControlled ? (value as T) : inner

	const latest = useLatest({ isControlled, onChange })

	const setValue = useCallback(
		(next: T) => {
			if (!latest.current.isControlled) setInner(next)
			latest.current.onChange?.(next)
		},
		[latest]
	)

	return [current, setValue] as const
}
