import { type FC, memo } from "react"

import { Button } from "@/components/ui"
import { Modal } from "@/components/ui/modal"

interface SessionModalProps {
	isOpen: boolean
	setIsOpen: (isOpen: boolean) => void
	isDeletingAvatar: boolean
	deleteAvatar: () => Promise<void>
}

const HeaderAvatarModalComponent: FC<SessionModalProps> = ({
	isOpen,
	setIsOpen,
	isDeletingAvatar,
	deleteAvatar
}) => {
	const handleDeleteAvatar = async () => {
		await deleteAvatar()
		setIsOpen(false)
	}

	return (
		<Modal
			open={isOpen}
			onOpenChange={setIsOpen}
			role="alertdialog"
			dismissible={!isDeletingAvatar}
			className="z-9999"
			shakeOnBlocked
		>
			<Modal.Content className="w-[90%]">
				<Modal.Header className="mb-4">
					<Modal.Title className="mb-1">Вы хотите удалить аватар?</Modal.Title>

					<Modal.Description>
						Это действие нельзя будет отменить
					</Modal.Description>
				</Modal.Header>

				<Modal.Footer className="gap-3">
					<Modal.Close
						variant="ghost"
						className="p-2 shadow-sm"
						disabled={isDeletingAvatar}
					>
						Нет, не удаляйте
					</Modal.Close>

					<Button
						variant="default"
						className="p-2"
						onClick={handleDeleteAvatar}
						isLoading={isDeletingAvatar}
					>
						Да, уберите его
					</Button>
				</Modal.Footer>
			</Modal.Content>
		</Modal>
	)
}

export const HeaderAvatarModal = memo(HeaderAvatarModalComponent)
HeaderAvatarModal.displayName = "HeaderAvatarModal"
