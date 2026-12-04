export interface ImageSource {
	image: CanvasImageSource
	width: number
	height: number
	dispose: () => void
}

export interface CropTransform {
	/** Zoom multiplier relative to the Fit scale. */
	zoom: number

	/** Rotation in radians. */
	rotation: number

	/** Image-space center offset. */
	centerX: number
	centerY: number
}

export interface CropGeometry {
	viewportSize: number
	cropSize: number
	baseScale: number
	scale: number
	rotatedWidth: number
	rotatedHeight: number
	maxOffsetX: number
	maxOffsetY: number
}

export interface Point {
	x: number
	y: number
}
