"use client"

import { type HTMLMotionProps, m } from "motion/react"
import type { FC, ReactNode } from "react"

import { cn } from "@/libs/utils"

import { CONTENT_BASE_CLASS, PLACEMENT_CLASS, SIZE_CLASS } from "../config"
import { ModalContentContext, useModalContext } from "../context"
import { useModalContent } from "../hooks/useModalContent"

import { ModalCloseButton } from "./modal-close-button"

interface ModalContentProps extends Omit<
	HTMLMotionProps<"div">,
	"variants" | "initial" | "animate" | "exit" | "role" | "children"
> {
	children: ReactNode
	className?: string
}

export const ModalContent: FC<ModalContentProps> = ({
	children,
	className,
	onAnimationComplete,
	...props
}) => {
	const context = useModalContext()
	const { contentRef, labels, registry } = useModalContent()

	return (
		<ModalContentContext.Provider value={registry}>
			<m.div
				{...props}
				ref={contentRef}
				id={context.baseId}
				role={context.role}
				aria-modal="true"
				aria-labelledby={labels.title ? context.titleId : undefined}
				aria-label={labels.title ? undefined : context.ariaLabel}
				aria-describedby={
					labels.description ? context.descriptionId : undefined
				}
				tabIndex={-1}
				variants={context.contentVariants}
				initial="hidden"
				animate="visible"
				exit="exit"
				onAnimationComplete={definition => {
					if (definition === "visible") context.onOpenComplete()

					onAnimationComplete?.(definition)
				}}
				className={cn(
					CONTENT_BASE_CLASS,
					SIZE_CLASS[context.size],
					PLACEMENT_CLASS[context.placement].content,
					className
				)}
			>
				{children}

				{context.showCloseButton && <ModalCloseButton />}
			</m.div>
		</ModalContentContext.Provider>
	)
}
