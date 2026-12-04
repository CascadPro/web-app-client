import { type FC, memo } from "react"

import { Button } from "@/components/ui"
import { Modal } from "@/components/ui/modal"

interface SessionModalProps {
	isOpen: boolean
	setIsOpen: (isOpen: boolean) => void
	type: "all" | "current"
	onDelete: () => void
	isDeleting: boolean
}

const SessionModalComponent: FC<SessionModalProps> = ({
	isOpen,
	setIsOpen,
	type,
	onDelete,
	isDeleting
}) => {
	const handleDelete = () => {
		onDelete()
		setIsOpen(false)
	}

	return (
		<Modal
			open={isOpen}
			onOpenChange={setIsOpen}
			role="alertdialog"
			dismissible={!isDeleting}
			shakeOnBlocked
		>
			<Modal.Content className="w-[90%]">
				<Modal.Header className="mb-4">
					<Modal.Title className="mb-1">
						{type === "all" ? "Завершить все сеансы?" : "Завершить сеанс?"}
					</Modal.Title>

					<Modal.Description>
						{type === "all" &&
							"На всех устройствах, кроме текущего будет выполнен выход. "}
						Это действие будет нельзя отменить.
					</Modal.Description>
				</Modal.Header>

				<Modal.Footer className="gap-3">
					<Modal.Close
						variant="ghost"
						className="p-2 shadow-sm"
						disabled={isDeleting}
					>
						Отмена
					</Modal.Close>

					<Button
						variant="default"
						className="p-2"
						onClick={handleDelete}
						isLoading={isDeleting}
					>
						Завершить
					</Button>
				</Modal.Footer>
			</Modal.Content>
		</Modal>
	)
}

export const SessionModal = memo(SessionModalComponent)
SessionModal.displayName = "SessionModal"
