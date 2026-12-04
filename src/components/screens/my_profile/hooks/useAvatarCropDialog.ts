import { useCallback, useEffect, useMemo, useState } from "react"

import {
	AVATAR_CROP_OUTPUT_SIZE,
	AVATAR_CROP_VIEWPORT_SIZE
} from "@/libs/constants/screens/profile/avatar"
import { exportAvatarCrop } from "@/libs/utils/screens/profile/avatar"

import { AvatarCropDialogProps } from "../types/avatar-crop"

import { useAvatarCrop } from "./useAvatarCrop"
import { useDialogKeyboard } from "./useDialogKeyboard"

export const useAvatarCropDialog = ({
	open,
	file,
	onConfirm,
	onOpenChange
}: AvatarCropDialogProps) => {
	const [isSaving, setIsSaving] = useState<boolean>(false)
	const [submitError, setSubmitError] = useState<string | null>(null)

	const {
		source,
		loading,
		error,
		transform,
		geometry,
		setZoom,
		zoomToFit,
		zoomToFull,
		rotateBy,
		commitTransform,
		handlePointerDown,
		handlePointerMove,
		handlePointerUp,
		handleWheel,
		resetPointers
	} = useAvatarCrop(file, open)

	const handleClose = useCallback(() => {
		if (isSaving) return

		resetPointers()
		onOpenChange(false)
	}, [isSaving, resetPointers, onOpenChange])

	const handleKeyboard = useCallback(
		(event: KeyboardEvent) => {
			if (!source || isSaving) return

			const current = transform

			const directions: Record<string, { x: number; y: number }> = {
				ArrowLeft: { x: -12, y: 0 },
				ArrowRight: { x: 12, y: 0 },
				ArrowUp: { x: 0, y: -12 },
				ArrowDown: { x: 0, y: 12 }
			}

			const direction = directions[event.key]

			if (direction) {
				event.preventDefault()

				if (!geometry) return

				const cos = Math.cos(current.rotation)
				const sin = Math.sin(current.rotation)
				const scale = geometry.scale

				if (scale <= 0) return

				const imageDelta = {
					x: (direction.x * cos + direction.y * sin) / scale,
					y: (-direction.x * sin + direction.y * cos) / scale
				}

				commitTransform({
					...current,
					centerX: current.centerX - imageDelta.x,
					centerY: current.centerY - imageDelta.y
				})

				return
			}

			if (
				(event.ctrlKey || event.metaKey) &&
				(event.key === "+" || event.key === "=")
			) {
				event.preventDefault()
				setZoom(current.zoom + 0.1)
			}

			if ((event.ctrlKey || event.metaKey) && event.key === "-") {
				event.preventDefault()
				setZoom(current.zoom - 0.1)
			}
		},
		[source, isSaving, transform, geometry, commitTransform, setZoom]
	)

	// Escape, фокус и Tab теперь на стороне Modal — здесь только клавиши кадрирования
	useDialogKeyboard(open, handleKeyboard)

	useEffect(() => {
		if (!open) {
			setIsSaving(false)
			setSubmitError(null)
			resetPointers()
		}
	}, [open, resetPointers])

	const handleConfirm = async () => {
		if (!source || !file || isSaving) return

		setIsSaving(true)
		setSubmitError(null)

		try {
			const blob = await exportAvatarCrop({
				source,
				transform,
				viewportSize: AVATAR_CROP_VIEWPORT_SIZE,
				outputSize: AVATAR_CROP_OUTPUT_SIZE,
				mimeType: "image/jpeg",
				quality: 0.94
			})

			const safeName = file.name.replace(/\.[^.]+$/, "") || "avatar"

			const croppedFile = new File([blob], `${safeName}-cropped.jpg`, {
				type: "image/jpeg",
				lastModified: Date.now()
			})

			await onConfirm(croppedFile)
			onOpenChange(false)
		} catch (reason) {
			setSubmitError(
				reason instanceof Error ? reason.message : "Не удалось сохранить аватар"
			)
		} finally {
			setIsSaving(false)
		}
	}

	const canReset = useMemo(
		() =>
			transform.zoom !== 1 ||
			transform.rotation !== 0 ||
			transform.centerX !== 0 ||
			transform.centerY !== 0,
		[transform]
	)

	const handleReset = useCallback(() => {
		commitTransform({
			centerX: 0,
			centerY: 0,
			rotation: 0,
			zoom: 1
		})
	}, [commitTransform])

	return {
		submitError,
		loading,
		error,
		isSaving,
		source,
		transform,
		canReset,
		rotateBy,
		setZoom,
		zoomToFit,
		zoomToFull,
		handleConfirm,
		handleClose,
		handlePointerDown,
		handlePointerMove,
		handlePointerUp,
		handleReset,
		handleWheel
	}
}
