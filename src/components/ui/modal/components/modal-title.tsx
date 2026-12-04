import { type FC, useContext } from "react"

import { Title } from "@/components/ui/title"
import { useIsoLayoutEffect } from "@/libs/hooks"

import { ModalContentContext, useModalContext } from "../context"
import type { ModalSectionProps } from "../types"

export const ModalTitle: FC<ModalSectionProps> = ({
	children,
	className = ""
}) => {
	const { titleId } = useModalContext()
	const { registerTitle } = useContext(ModalContentContext)

	useIsoLayoutEffect(() => registerTitle(), [registerTitle])

	return (
		<Title id={titleId} size="md" className={className}>
			{children}
		</Title>
	)
}
