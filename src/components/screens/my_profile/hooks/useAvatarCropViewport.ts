import { useSpring } from "motion/react"
import { useEffect, useId, useRef } from "react"

import { useReduceMotion } from "@/libs/motion"
import { getCropGeometry } from "@/libs/utils/screens/profile/avatar"
import type { CropTransform, ImageSource } from "@/types/screens/avatar"

export const useAvatarCropViewport = (
	source: ImageSource | null,
	transform: CropTransform,
	viewportSize: number
) => {
	const canvasRef = useRef<HTMLCanvasElement>(null)
	const transformRef = useRef(transform)
	const renderRef = useRef<() => void>(() => {})

	const maskId = useId()
	const reducedMotion = useReduceMotion()

	transformRef.current = transform

	const springConfig = reducedMotion
		? { duration: 0 }
		: {
				stiffness: 280,
				damping: 30,
				mass: 0.7
			}

	const animatedZoom = useSpring(transform.zoom, springConfig)

	const animatedRotation = useSpring(transform.rotation, springConfig)

	useEffect(() => {
		animatedZoom.set(transform.zoom)
	}, [animatedZoom, transform.zoom])

	useEffect(() => {
		animatedRotation.set(transform.rotation)
	}, [animatedRotation, transform.rotation])

	useEffect(() => {
		const canvas = canvasRef.current

		if (!canvas || !source) {
			renderRef.current = () => {}
			return
		}

		const context = canvas.getContext("2d")

		if (!context) return

		const dpr = Math.min(window.devicePixelRatio || 1, 2)

		canvas.width = Math.round(viewportSize * dpr)
		canvas.height = Math.round(viewportSize * dpr)

		const render = () => {
			const currentTransform = transformRef.current
			const zoom = animatedZoom.get()
			const rotation = animatedRotation.get()

			const geometry = getCropGeometry(
				source.width,
				source.height,
				viewportSize,
				zoom,
				rotation
			)

			context.setTransform(dpr, 0, 0, dpr, 0, 0)

			context.clearRect(0, 0, viewportSize, viewportSize)

			context.save()

			context.translate(viewportSize / 2, viewportSize / 2)

			context.scale(geometry.scale, geometry.scale)

			context.rotate(rotation)

			context.translate(
				-(source.width / 2 + currentTransform.centerX),
				-(source.height / 2 + currentTransform.centerY)
			)

			context.drawImage(source.image, 0, 0, source.width, source.height)

			context.restore()
		}

		renderRef.current = render

		const unsubscribeZoom = animatedZoom.on("change", render)

		const unsubscribeRotation = animatedRotation.on("change", render)

		render()

		return () => {
			unsubscribeZoom()
			unsubscribeRotation()

			renderRef.current = () => {}
		}
	}, [source, viewportSize, animatedZoom, animatedRotation])

	useEffect(() => {
		renderRef.current()
	}, [transform.centerX, transform.centerY])

	const cropRadius = viewportSize / (2 * Math.SQRT2)

	return {
		canvasRef,
		maskId,
		cropRadius
	}
}
