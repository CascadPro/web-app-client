import { useRef } from "react"

import { useIsoLayoutEffect } from "./"

/** Ref с актуальным значением — позволяет держать стабильные хендлеры */
export function useLatest<T>(value: T) {
	const ref = useRef(value)

	useIsoLayoutEffect(() => {
		ref.current = value
	})

	return ref
}
