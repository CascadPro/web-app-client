import { m } from "motion/react"
import type { FC, MouseEvent, PointerEvent } from "react"

import { cn } from "@/libs/utils"

import { BACKDROP_CLASS } from "../config"
import type { ModalBackdropVariant } from "../types"
import { getBackdropTransition } from "../utils"

interface Props {
	variant: ModalBackdropVariant
	className?: string
	reducedMotion: boolean
	motionScale: number
	onPointerDown?: (event: PointerEvent<HTMLDivElement>) => void
	onClick?: (event: MouseEvent<HTMLDivElement>) => void
}

export const ModalBackdrop: FC<Props> = ({
	variant,
	className,
	reducedMotion,
	motionScale,
	onPointerDown,
	onClick
}) => {
	const resolved = variant === "blur" && motionScale < 1 ? "default" : variant

	return (
		<m.div
			aria-hidden="true"
			className={cn(
				"pointer-events-auto absolute inset-0 cursor-default select-none",
				BACKDROP_CLASS[resolved],
				className
			)}
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			transition={getBackdropTransition(reducedMotion, motionScale)}
			onPointerDown={onPointerDown}
			onMouseDown={event => event.preventDefault()}
			onClick={onClick}
			onContextMenu={event => event.preventDefault()}
		/>
	)
}
