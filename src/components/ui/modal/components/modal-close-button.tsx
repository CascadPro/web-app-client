import { XIcon } from "lucide-react"
import { m } from "motion/react"
import type { FC } from "react"

import { Button } from "@/components/ui/button"

import { useModalContext } from "../context"
import { CLOSE_BUTTON_VARIANTS } from "../utils"

export const ModalCloseButton: FC = () => {
	const { closeButtonLabel, dismissible, entranceAnimated, requestClose } =
		useModalContext()

	return (
		<m.div
			className="absolute top-3 right-3 z-10 sm:top-4 sm:right-4"
			variants={entranceAnimated ? CLOSE_BUTTON_VARIANTS : undefined}
		>
			<Button
				variant="ghost"
				aria-label={closeButtonLabel}
				title={closeButtonLabel}
				data-modal-close=""
				disabled={!dismissible}
				className="group/close text-on-surface-variant hover:bg-secondary/40 hover:text-on-surface active:bg-secondary/40 focus-visible:ring-primary/50 size-9 rounded-full p-0 focus-visible:ring-2 focus-visible:outline-none"
				onClick={() => requestClose("close-button")}
			>
				<XIcon
					size={20}
					className="transition-transform duration-200 group-hover/close:rotate-90 group-focus-visible/close:rotate-90 motion-reduce:transition-none"
				/>
			</Button>
		</m.div>
	)
}
