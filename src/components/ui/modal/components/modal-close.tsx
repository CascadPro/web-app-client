import type { FC } from "react"

import { Button, type ButtonProps } from "@/components/ui/button"

import { useModalContext } from "../context"

export const ModalClose: FC<ButtonProps> = ({
	onClick,
	disabled,
	...props
}) => {
	const { requestClose, dismissible } = useModalContext()

	return (
		<Button
			{...props}
			disabled={disabled ?? !dismissible}
			onClick={event => {
				onClick?.(event)

				if (!event.defaultPrevented) requestClose("close-button")
			}}
		/>
	)
}
