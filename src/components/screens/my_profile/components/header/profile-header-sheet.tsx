"use client"

import { Trash2Icon, UploadIcon } from "lucide-react"
import dynamic from "next/dynamic"
import { type FC, memo, useCallback } from "react"

import { BottomSheet } from "@/components/ui"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { AVATAR_ALLOWED_FILE_TYPES } from "@/libs/constants/screens/profile/avatar"

import { useProfileHeaderSheet } from "../../hooks/useProfileHeaderSheet"

const DynamicHeaderAvatarModal = dynamic(
	() => import("./header-avatar-modal").then(mod => mod.HeaderAvatarModal),
	{ ssr: false }
)

const DynamicAvatarCropDialog = dynamic(
	() =>
		import("../avatar-crop/avatar-crop-dialog").then(
			mod => mod.AvatarCropDialog
		),
	{ ssr: false }
)

interface Props {
	isOpen: boolean
	setIsOpen: (open: boolean) => void
	hasAvatar: boolean
	handleModalClose: () => void
}

const ProfileHeaderSheetComponent: FC<Props> = ({
	isOpen,
	setIsOpen,
	hasAvatar,
	handleModalClose
}) => {
	const handleClose = useCallback(() => {
		setIsOpen(false)
		handleModalClose()
	}, [setIsOpen, handleModalClose])

	const {
		inputRef,
		selectedFile,
		validationError,
		cropIsOpen,
		modalIsOpen,
		isDeleting,
		isUploading,
		setModalIsOpen,
		handleFileChange,
		handleCropOpenChange,
		handleCropConfirm,
		handleDeleteAvatar
	} = useProfileHeaderSheet(handleClose)

	const handleSheetChange = (open: boolean) => {
		if (isDeleting || isUploading || cropIsOpen) return
		setIsOpen(open)
	}

	return (
		<>
			<BottomSheet
				open={isOpen && !cropIsOpen}
				onChange={handleSheetChange}
				zIndex={8888 + 1}
				className="flex flex-col gap-2 px-3 py-6 [&>button]:gap-1 [&>button]:p-2 [&>button]:text-base"
				indicator={false}
				panelCN="bg-background!"
				dragToClose={!isDeleting && !isUploading && !cropIsOpen}
			>
				<Button
					variant="default-2"
					onClick={() => inputRef.current?.click()}
					disabled={isDeleting || isUploading}
				>
					<UploadIcon size={20} />
					Загрузить изображение
				</Button>

				<input
					ref={inputRef}
					type="file"
					accept={AVATAR_ALLOWED_FILE_TYPES.join(",")}
					className="sr-only"
					onChange={handleFileChange}
				/>

				<p className="text-on-surface-variant px-2 text-xs">
					JPG, PNG, WEBP или GIF, до 10 МБ. После выбора откроется редактор
					кадрирования.
				</p>

				{validationError && (
					<p role="alert" className="text-destructive px-2 text-xs">
						{validationError}
					</p>
				)}

				{hasAvatar && (
					<>
						<Separator type="horizontal" className="bg-secondary my-4" />
						<Button
							variant="destructive-outline"
							onClick={() => setModalIsOpen(true)}
							isLoading={isDeleting}
							disabled={isDeleting || isUploading}
						>
							<Trash2Icon size={20} />
							Удалить аватар
						</Button>
					</>
				)}
			</BottomSheet>

			{hasAvatar && (
				<DynamicHeaderAvatarModal
					isOpen={modalIsOpen}
					setIsOpen={setModalIsOpen}
					isDeletingAvatar={isDeleting}
					deleteAvatar={handleDeleteAvatar}
				/>
			)}

			<DynamicAvatarCropDialog
				file={selectedFile}
				open={cropIsOpen}
				onOpenChange={handleCropOpenChange}
				onConfirm={handleCropConfirm}
			/>
		</>
	)
}

export const ProfileHeaderSheet = memo(ProfileHeaderSheetComponent)
ProfileHeaderSheet.displayName = "ProfileHeaderSheet"
