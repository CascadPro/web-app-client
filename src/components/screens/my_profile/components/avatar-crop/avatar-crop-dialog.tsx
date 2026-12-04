"use client"

import { FC } from "react"

import { Modal } from "@/components/ui/modal"
import { AVATAR_CROP_VIEWPORT_SIZE } from "@/libs/constants/screens/profile/avatar"

import { useAvatarCropDialog } from "../../hooks/useAvatarCropDialog"
import type { AvatarCropDialogProps } from "../../types/avatar-crop"

import { AvatarCropFooter } from "./avatar-crop-footer"
import { CropControls } from "./crop-controls"
import { CropViewport } from "./crop-viewport"

export const AvatarCropDialog: FC<AvatarCropDialogProps> = props => {
	const {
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
		handleWheel,
		handleReset
	} = useAvatarCropDialog(props)

	return (
		<>
			<Modal
				open={isSaving || props.open}
				onOpenChange={handleClose}
				overlayInteractive={false}
				dismissible={!isSaving}
				shakeOnBlocked
				closeButtonLabel="Закрыть редактор"
			>
				<Modal.Content className="w-[95%]">
					<Modal.Header>
						<Modal.Title>Кадрирование аватара</Modal.Title>

						<Modal.Description className="ml-0.5 text-sm">
							Перемещайте фото и настройте масштаб
						</Modal.Description>
					</Modal.Header>

					<Modal.Body>
						<CropViewport
							source={source}
							transform={transform}
							viewportSize={AVATAR_CROP_VIEWPORT_SIZE}
							onPointerDown={handlePointerDown}
							onPointerMove={handlePointerMove}
							onPointerUp={handlePointerUp}
							onPointerCancel={handlePointerUp}
							onWheel={handleWheel}
						/>

						{(loading || error) && (
							<div
								className="mt-3 text-center text-sm"
								role={error ? "alert" : "status"}
							>
								{error ?? "Загрузка изображения…"}
							</div>
						)}

						<CropControls
							zoom={transform.zoom}
							disabled={!source || isSaving}
							onZoomChange={setZoom}
							onRotate={rotateBy}
							handleFit={zoomToFit}
							handleFull={zoomToFull}
						/>

						{(submitError || error) && (
							<p role="alert" className="text-destructive mt-3 text-sm">
								{submitError ?? error}
							</p>
						)}
					</Modal.Body>

					<AvatarCropFooter
						canConfirm={!!source && !loading && !error}
						canReset={canReset}
						isSaving={isSaving}
						handleConfirm={handleConfirm}
						handleReset={handleReset}
					/>
				</Modal.Content>
			</Modal>
		</>
	)
}
