import type { FC } from "react"

import { Button } from "@/components/ui"
import { Modal } from "@/components/ui/modal"
import { useLogout } from "@/libs/hooks"

interface SessionModalProps {
	isOpen: boolean
	setIsOpen: (isOpen: boolean) => void
}

export const LogoutModal: FC<SessionModalProps> = ({ isOpen, setIsOpen }) => {
	const [logout, isLoggingOut] = useLogout()

	const handleLogout = async () => {
		await logout()
		setIsOpen(false)
	}

	return (
		<Modal
			open={isOpen}
			onOpenChange={setIsOpen}
			role="alertdialog"
			dismissible={!isLoggingOut}
			shakeOnBlocked
		>
			<Modal.Content className="w-[90%]">
				<Modal.Header className="mb-4">
					<Modal.Title className="mb-1">Вы хотите выйти?</Modal.Title>

					<Modal.Description>
						При выходе из системы удалятся все скачанные файлы и применятся
						стандартные настройки интерфейса
					</Modal.Description>
				</Modal.Header>

				<Modal.Footer className="gap-3">
					<Modal.Close
						variant="ghost"
						className="p-2 shadow-sm"
						disabled={isLoggingOut}
					>
						Нет, оставьте меня
					</Modal.Close>

					<Button
						variant="default"
						className="p-2"
						onClick={handleLogout}
						isLoading={isLoggingOut}
					>
						Да, хочу выйти!
					</Button>
				</Modal.Footer>
			</Modal.Content>
		</Modal>
	)
}
