import { m } from "motion/react"
import type { FC } from "react"

import { cn } from "@/libs/utils"

import { useModalContext } from "../context"
import type { ModalSectionProps } from "../types"
import { SECTION_VARIANTS } from "../utils"

export const ModalFooter: FC<ModalSectionProps> = ({ children, className }) => {
	const { staggerSections } = useModalContext()

	return (
		<m.div
			variants={staggerSections ? SECTION_VARIANTS : undefined}
			className={cn(
				"border-outline/20 flex shrink-0 flex-col-reverse gap-2 border-t p-4 sm:flex-row sm:justify-end sm:px-6",
				className
			)}
		>
			{children}
		</m.div>
	)
}
