import type { CropGeometry, CropTransform, Point } from "@/types/screens/avatar"

export const MIN_ZOOM = 0.1
export const MAX_ZOOM = 5
export const DEFAULT_ZOOM = 1

export function clamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value))
}

export function normalizeRotation(rotation: number): number {
	const fullRotation = Math.PI * 2
	return ((rotation % fullRotation) + fullRotation) % fullRotation
}

export function getRotatedDimensions(
	width: number,
	height: number,
	rotation: number
): Point {
	const cos = Math.abs(Math.cos(rotation))
	const sin = Math.abs(Math.sin(rotation))

	return {
		x: width * cos + height * sin,
		y: width * sin + height * cos
	}
}

export function getCropGeometry(
	width: number,
	height: number,
	viewportSize: number,
	zoom: number,
	rotation: number
): CropGeometry {
	if (width <= 0 || height <= 0 || viewportSize <= 0) {
		throw new Error("Invalid crop dimensions")
	}

	const cropSize = viewportSize / Math.SQRT2

	const rotated = getRotatedDimensions(width, height, rotation)

	const baseScale = Math.min(cropSize / rotated.x, cropSize / rotated.y)

	const scale = baseScale * clamp(zoom, MIN_ZOOM, MAX_ZOOM)

	const visibleImageWidth = cropSize / scale
	const visibleImageHeight = cropSize / scale

	const maxOffsetX = Math.max(0, (rotated.x - visibleImageWidth) / 2)

	const maxOffsetY = Math.max(0, (rotated.y - visibleImageHeight) / 2)

	return {
		viewportSize,
		cropSize,
		baseScale,
		scale,
		rotatedWidth: rotated.x,
		rotatedHeight: rotated.y,
		maxOffsetX,
		maxOffsetY
	}
}

export function clampTransform(
	transform: CropTransform,
	width: number,
	height: number,
	viewportSize: number
): CropTransform {
	const zoom = clamp(transform.zoom, MIN_ZOOM, MAX_ZOOM)

	const rotation = normalizeRotation(transform.rotation)

	const geometry = getCropGeometry(width, height, viewportSize, zoom, rotation)

	const cos = Math.cos(rotation)
	const sin = Math.sin(rotation)

	// Convert the image-space center offset into rotated coordinates.
	const rotatedX = transform.centerX * cos - transform.centerY * sin

	const rotatedY = transform.centerX * sin + transform.centerY * cos

	const clampedX = clamp(rotatedX, -geometry.maxOffsetX, geometry.maxOffsetX)

	const clampedY = clamp(rotatedY, -geometry.maxOffsetY, geometry.maxOffsetY)

	// Convert the clamped offset back into image coordinates.
	return {
		zoom,
		rotation,
		centerX: clampedX * cos + clampedY * sin,
		centerY: -clampedX * sin + clampedY * cos
	}
}

export function createFitTransform(rotation = 0): CropTransform {
	return {
		zoom: DEFAULT_ZOOM,
		rotation: normalizeRotation(rotation),
		centerX: 0,
		centerY: 0
	}
}

export function createFullTransform(
	width: number,
	height: number,
	viewportSize: number,
	rotation = 0
): CropTransform {
	const rotated = getRotatedDimensions(width, height, rotation)

	const cropSize = viewportSize / Math.SQRT2

	const baseScale = Math.min(cropSize / rotated.x, cropSize / rotated.y)

	const coverScale = Math.max(cropSize / rotated.x, cropSize / rotated.y)

	return {
		zoom: clamp(coverScale / baseScale, MIN_ZOOM, MAX_ZOOM),
		rotation: normalizeRotation(rotation),
		centerX: 0,
		centerY: 0
	}
}

/**
 * Converts a screen-space pointer movement into image-space movement.
 */
export function screenDeltaToImageDelta(
	delta: Point,
	zoom: number,
	baseScale: number,
	rotation: number
): Point {
	const scale = baseScale * zoom

	if (scale <= 0) {
		return { x: 0, y: 0 }
	}

	const cos = Math.cos(rotation)
	const sin = Math.sin(rotation)

	return {
		x: (delta.x * cos + delta.y * sin) / scale,
		y: (-delta.x * sin + delta.y * cos) / scale
	}
}
