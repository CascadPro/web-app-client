import { m } from "motion/react"
import type { FC } from "react"

import { cn } from "@/libs/utils"

import { useModalContext } from "../context"
import type { ModalSectionProps } from "../types"
import { SECTION_VARIANTS } from "../utils"

export const ModalBody: FC<ModalSectionProps> = ({ children, className }) => {
	const { staggerSections } = useModalContext()

	return (
		<m.div
			variants={staggerSections ? SECTION_VARIANTS : undefined}
			className={cn(
				"min-h-0 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6",
				className
			)}
		>
			{children}
		</m.div>
	)
}
