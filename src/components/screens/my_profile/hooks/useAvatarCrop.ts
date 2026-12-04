import { Point } from "motion/react"
import type { PointerEvent as ReactPointerEvent, WheelEvent } from "react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { AVATAR_CROP_VIEWPORT_SIZE } from "@/libs/constants/screens/profile/avatar"
import {
	clamp,
	clampTransform,
	createFitTransform,
	createFullTransform,
	getCropGeometry,
	loadImageSource,
	MAX_ZOOM,
	MIN_ZOOM,
	normalizeRotation,
	screenDeltaToImageDelta
} from "@/libs/utils/screens/profile/avatar"
import { CropTransform, ImageSource } from "@/types/screens/avatar"

import { PointerPosition } from "../types/avatar-crop"

interface PinchState {
	distance: number
	midpoint: Point
}

export function useAvatarCrop(file: File | null, open: boolean) {
	const [source, setSource] = useState<ImageSource | null>(null)
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState<string | null>(null)

	const [transform, setTransform] =
		useState<CropTransform>(createFitTransform())

	const transformRef = useRef(transform)
	const sourceRef = useRef<ImageSource | null>(null)

	const pointersRef = useRef<Map<number, PointerPosition>>(new Map())

	const pinchRef = useRef<PinchState | null>(null)

	const commitTransform = useCallback((next: CropTransform) => {
		const currentSource = sourceRef.current

		if (!currentSource) return

		const nextTransform = clampTransform(
			next,
			currentSource.width,
			currentSource.height,
			AVATAR_CROP_VIEWPORT_SIZE
		)

		transformRef.current = nextTransform
		setTransform(nextTransform)
	}, [])

	useEffect(() => {
		if (!open || !file) return

		let active = true
		let loadedSource: ImageSource | null = null

		setLoading(true)
		setError(null)
		setSource(null)
		sourceRef.current = null

		transformRef.current = createFitTransform()
		setTransform(createFitTransform())

		loadImageSource(file)
			.then(nextSource => {
				if (!active) {
					nextSource.dispose()
					return
				}

				loadedSource = nextSource
				sourceRef.current = nextSource

				setSource(nextSource)
			})
			.catch((reason: unknown) => {
				if (!active) return

				setError(
					reason instanceof Error
						? reason.message
						: "Не удалось открыть изображение"
				)
			})
			.finally(() => {
				if (active) {
					setLoading(false)
				}
			})

		return () => {
			active = false

			loadedSource?.dispose()

			if (sourceRef.current === loadedSource) {
				sourceRef.current = null
			}
		}
	}, [file, open])

	const geometry = useMemo(() => {
		if (!source) return null

		return getCropGeometry(
			source.width,
			source.height,
			AVATAR_CROP_VIEWPORT_SIZE,
			transform.zoom,
			transform.rotation
		)
	}, [source, transform.zoom, transform.rotation])

	const setZoom = useCallback(
		(zoom: number) => {
			const current = transformRef.current

			commitTransform({
				...current,
				zoom: clamp(zoom, MIN_ZOOM, MAX_ZOOM)
			})
		},
		[commitTransform]
	)

	const rotateBy = useCallback(
		(degrees: number) => {
			const current = transformRef.current

			commitTransform({
				...current,
				rotation: normalizeRotation(
					current.rotation + (degrees * Math.PI) / 180
				)
			})
		},
		[commitTransform]
	)

	const zoomToFit = useCallback(() => {
		commitTransform(createFitTransform(transformRef.current.rotation))
	}, [commitTransform])

	const zoomToFull = useCallback(() => {
		const currentSource = sourceRef.current

		if (!currentSource) return

		commitTransform(
			createFullTransform(
				currentSource.width,
				currentSource.height,
				AVATAR_CROP_VIEWPORT_SIZE,
				transformRef.current.rotation
			)
		)
	}, [commitTransform])

	const handlePointerDown = useCallback(
		(event: ReactPointerEvent<HTMLDivElement>) => {
			event.currentTarget.setPointerCapture(event.pointerId)

			pointersRef.current.set(event.pointerId, {
				id: event.pointerId,
				x: event.clientX,
				y: event.clientY
			})

			if (pointersRef.current.size === 2) {
				const [a, b] = [...pointersRef.current.values()]

				pinchRef.current = {
					distance: Math.hypot(a.x - b.x, a.y - b.y),
					midpoint: {
						x: (a.x + b.x) / 2,
						y: (a.y + b.y) / 2
					}
				}
			}
		},
		[]
	)

	const handlePointerMove = useCallback(
		(event: ReactPointerEvent<HTMLDivElement>) => {
			const previous = pointersRef.current.get(event.pointerId)
			const currentSource = sourceRef.current

			if (!previous || !currentSource) return

			const current: PointerPosition = {
				id: event.pointerId,
				x: event.clientX,
				y: event.clientY
			}

			pointersRef.current.set(event.pointerId, current)

			const currentTransform = transformRef.current

			const rect = event.currentTarget.getBoundingClientRect()

			if (rect.width <= 0 || rect.height <= 0) return

			const scaleX = AVATAR_CROP_VIEWPORT_SIZE / rect.width
			const scaleY = AVATAR_CROP_VIEWPORT_SIZE / rect.height

			const currentGeometry = getCropGeometry(
				currentSource.width,
				currentSource.height,
				AVATAR_CROP_VIEWPORT_SIZE,
				currentTransform.zoom,
				currentTransform.rotation
			)

			if (pointersRef.current.size >= 2) {
				const [a, b] = [...pointersRef.current.values()]

				const distance = Math.hypot(a.x - b.x, a.y - b.y)

				const midpoint = {
					x: (a.x + b.x) / 2,
					y: (a.y + b.y) / 2
				}

				const last = pinchRef.current

				if (last && last.distance > 0) {
					const nextZoom = clamp(
						currentTransform.zoom * (distance / last.distance),
						MIN_ZOOM,
						MAX_ZOOM
					)

					const delta = {
						x: (midpoint.x - last.midpoint.x) * scaleX,
						y: (midpoint.y - last.midpoint.y) * scaleY
					}

					const imageDelta = screenDeltaToImageDelta(
						delta,
						currentTransform.zoom,
						currentGeometry.baseScale,
						currentTransform.rotation
					)

					commitTransform({
						...currentTransform,
						zoom: nextZoom,
						centerX: currentTransform.centerX - imageDelta.x,
						centerY: currentTransform.centerY - imageDelta.y
					})
				}

				pinchRef.current = {
					distance,
					midpoint
				}

				return
			}

			// Один палец — только перемещение
			if (pointersRef.current.size === 1) {
				pinchRef.current = null
			}

			const delta = {
				x: (current.x - previous.x) * scaleX,
				y: (current.y - previous.y) * scaleY
			}

			const imageDelta = screenDeltaToImageDelta(
				delta,
				currentTransform.zoom,
				currentGeometry.baseScale,
				currentTransform.rotation
			)

			commitTransform({
				...currentTransform,
				centerX: currentTransform.centerX - imageDelta.x,
				centerY: currentTransform.centerY - imageDelta.y
			})
		},
		[commitTransform]
	)

	const handlePointerUp = useCallback(
		(event: ReactPointerEvent<HTMLDivElement>) => {
			pointersRef.current.delete(event.pointerId)
			pinchRef.current = null
		},
		[]
	)

	const handleWheel = useCallback(
		(event: WheelEvent<HTMLDivElement>) => {
			event.preventDefault()

			const current = transformRef.current

			setZoom(current.zoom * Math.exp(-event.deltaY * 0.002))
		},
		[setZoom]
	)

	const resetPointers = useCallback(() => {
		pointersRef.current.clear()
		pinchRef.current = null
	}, [])

	return {
		source,
		loading,
		error,
		transform,
		geometry,
		rotateBy,
		setZoom,
		zoomToFit,
		zoomToFull,
		commitTransform,
		handlePointerDown,
		handlePointerMove,
		handlePointerUp,
		handleWheel,
		resetPointers
	}
}
