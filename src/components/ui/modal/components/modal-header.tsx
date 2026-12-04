import { m } from "motion/react"
import type { FC } from "react"

import { cn } from "@/libs/utils"

import { useModalContext } from "../context"
import type { ModalSectionProps } from "../types"
import { SECTION_VARIANTS } from "../utils"

export const ModalHeader: FC<ModalSectionProps> = ({ children, className }) => {
	const { showCloseButton, staggerSections } = useModalContext()

	return (
		<m.div
			variants={staggerSections ? SECTION_VARIANTS : undefined}
			className={cn(
				"shrink-0 px-5 pt-5 sm:px-6 sm:pt-6",
				showCloseButton && "pr-14 sm:pr-16",
				className
			)}
		>
			{children}
		</m.div>
	)
}
