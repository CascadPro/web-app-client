import { useEffect, useLayoutEffect } from "react"

/** useLayoutEffect без предупреждений на сервере (Next.js SSR) */
export const useIsoLayoutEffect =
	typeof window !== "undefined" ? useLayoutEffect : useEffect
