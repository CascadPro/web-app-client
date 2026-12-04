import type { CropTransform, ImageSource } from "@/types/screens/avatar"

import { getCropGeometry } from "./geometry"

interface ExportAvatarCropOptions {
	source: ImageSource
	transform: CropTransform
	viewportSize: number
	outputSize?: number
	mimeType?: string
	quality?: number
}

function createCanvas(size: number): {
	canvas: HTMLCanvasElement
	context: CanvasRenderingContext2D
} {
	const canvas = document.createElement("canvas")

	canvas.width = size
	canvas.height = size

	const context = canvas.getContext("2d", {
		alpha: true
	})

	if (!context) {
		throw new Error("Не удалось создать Canvas context")
	}

	return { canvas, context }
}

function canvasToBlob(
	canvas: HTMLCanvasElement,
	mimeType: string,
	quality: number
): Promise<Blob> {
	return new Promise((resolve, reject) => {
		canvas.toBlob(
			blob => {
				if (!blob) {
					reject(new Error("Не удалось экспортировать изображение"))
					return
				}

				resolve(blob)
			},
			mimeType,
			quality
		)
	})
}

export async function exportAvatarCrop({
	source,
	transform,
	viewportSize,
	outputSize = 1024,
	mimeType = "image/jpeg",
	quality = 0.94
}: ExportAvatarCropOptions): Promise<Blob> {
	if (source.width <= 0 || source.height <= 0) {
		throw new Error("Некорректный размер изображения")
	}

	if (outputSize <= 0 || viewportSize <= 0) {
		throw new Error("Некорректный размер экспорта")
	}

	const geometry = getCropGeometry(
		source.width,
		source.height,
		viewportSize,
		transform.zoom,
		transform.rotation
	)

	const { canvas, context } = createCanvas(outputSize)

	const outputScale = outputSize / geometry.cropSize

	context.save()

	context.translate(outputSize / 2, outputSize / 2)

	context.scale(geometry.scale * outputScale, geometry.scale * outputScale)

	context.rotate(transform.rotation)

	context.translate(
		-(source.width / 2 + transform.centerX),
		-(source.height / 2 + transform.centerY)
	)

	context.drawImage(source.image, 0, 0, source.width, source.height)

	context.restore()

	return canvasToBlob(canvas, mimeType, quality)
}
