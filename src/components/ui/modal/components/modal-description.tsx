import { type FC, useContext } from "react"

import { useIsoLayoutEffect } from "@/libs/hooks"
import { cn } from "@/libs/utils"

import { ModalContentContext, useModalContext } from "../context"
import type { ModalSectionProps } from "../types"

export const ModalDescription: FC<ModalSectionProps> = ({
	children,
	className
}) => {
	const { descriptionId } = useModalContext()
	const { registerDescription } = useContext(ModalContentContext)

	useIsoLayoutEffect(() => registerDescription(), [registerDescription])

	return (
		<p id={descriptionId} className={cn("text-on-surface-variant", className)}>
			{children}
		</p>
	)
}
