import type { ImageSource } from "@/types/screens/avatar"

async function loadImageBitmap(file: File): Promise<ImageBitmap | null> {
	if (typeof createImageBitmap !== "function") {
		return null
	}

	try {
		return await createImageBitmap(file, {
			imageOrientation: "from-image"
		})
	} catch {
		try {
			return await createImageBitmap(file)
		} catch {
			return null
		}
	}
}

function loadHtmlImage(url: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const image = new Image()

		image.onload = () => resolve(image)
		image.onerror = () => {
			reject(new Error("Не удалось прочитать изображение"))
		}

		image.src = url
	})
}

export async function loadImageSource(file: File): Promise<ImageSource> {
	const bitmap = await loadImageBitmap(file)

	if (bitmap) {
		return {
			image: bitmap,
			width: bitmap.width,
			height: bitmap.height,
			dispose: () => bitmap.close()
		}
	}

	const url = URL.createObjectURL(file)

	try {
		const image = await loadHtmlImage(url)

		return {
			image,
			width: image.naturalWidth,
			height: image.naturalHeight,
			dispose: () => URL.revokeObjectURL(url)
		}
	} catch (error) {
		URL.revokeObjectURL(url)
		throw error
	}
}
