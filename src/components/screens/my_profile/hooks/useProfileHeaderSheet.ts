import {
	type ChangeEvent,
	type RefObject,
	useCallback,
	useRef,
	useState
} from "react"

import {
	toast,
	TOAST_ERROR_DURATION,
	TOAST_SUCCESS_DURATION
} from "@/components/ui/toast"
import {
	AVATAR_ALLOWED_FILE_TYPES,
	AVATAR_MAX_SIZE
} from "@/libs/constants/screens/profile/avatar"
import { useDeleteAvatar, useUploadAvatar } from "@/libs/query/hooks"
import { createIdempotencyKey } from "@/libs/query/idempotency"
import { errorCatch } from "@/libs/utils"

interface UseProfileHeaderSheetReturn {
	inputRef: RefObject<HTMLInputElement | null>
	selectedFile: File | null
	validationError: string | null
	cropIsOpen: boolean
	modalIsOpen: boolean
	isDeleting: boolean
	isUploading: boolean
	setModalIsOpen: (value: boolean | ((prevState: boolean) => boolean)) => void
	handleFileChange: (event: ChangeEvent<HTMLInputElement, Element>) => void
	handleCropOpenChange: (open: boolean) => void
	handleCropConfirm: (croppedFile: File) => Promise<void>
	handleDeleteAvatar: () => Promise<void>
}

export const useProfileHeaderSheet = (
	handleClose: () => void
): UseProfileHeaderSheetReturn => {
	const inputRef = useRef<HTMLInputElement>(null)

	const { mutateAsync: deleteAvatar, isPending: isDeleting } = useDeleteAvatar()
	const { mutateAsync: uploadAvatar, isPending: isUploading } =
		useUploadAvatar()

	const [cropIsOpen, setCropIsOpen] = useState<boolean>(false)
	const [modalIsOpen, setModalIsOpen] = useState<boolean>(false)

	const [selectedFile, setSelectedFile] = useState<File | null>(null)
	const [validationError, setValidationError] = useState<string | null>(null)

	const handleDeleteAvatar = useCallback(async () => {
		const id = toast.loading("Пожалуйста, подождите...", { dismissible: false })
		try {
			await deleteAvatar({ idempotencyKey: createIdempotencyKey() })
			handleClose()
			toast.update(id, {
				type: "success",
				title: "Аватар успешно удален",
				duration: TOAST_SUCCESS_DURATION
			})
		} catch (error) {
			toast.update(id, {
				type: "error",
				title: "Не удалось удалить аватар",
				description: errorCatch(error).message,
				duration: TOAST_ERROR_DURATION
			})
		}
	}, [deleteAvatar, handleClose])

	const handleUploadAvatar = useCallback(
		async (file: File) => {
			const id = toast.loading("Загружаем аватар…")
			try {
				await uploadAvatar({
					file,
					idempotencyKey: createIdempotencyKey()
				})
				handleClose()
				toast.update(id, {
					type: "success",
					title: "Аватар успешно загружен",
					duration: TOAST_SUCCESS_DURATION
				})
			} catch (error) {
				toast.update(id, {
					type: "error",
					title: "Не удалось загрузить аватар",
					description: errorCatch(error).message,
					duration: TOAST_ERROR_DURATION
				})
				throw error
			}
		},
		[uploadAvatar, handleClose]
	)

	const handleUpdateClick = useCallback(() => {
		inputRef.current?.click()
	}, [])

	const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0]
		event.target.value = ""

		if (!file) return

		setValidationError(null)

		if (!AVATAR_ALLOWED_FILE_TYPES.includes(file.type)) {
			setValidationError("Поддерживаются JPG, PNG, WEBP и GIF")
			return
		}

		if (file.size > AVATAR_MAX_SIZE) {
			setValidationError("Размер изображения не должен превышать 10 МБ")
			return
		}

		setSelectedFile(file)
		setCropIsOpen(true)
	}

	const handleCropConfirm = async (croppedFile: File) => {
		await handleUploadAvatar(croppedFile)
		setSelectedFile(null)
	}

	const handleCropOpenChange = (open: boolean) => {
		setCropIsOpen(open)
		if (!open) setSelectedFile(null)
	}

	return {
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
	}
}
