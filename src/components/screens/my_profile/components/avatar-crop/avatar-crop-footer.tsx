import {
	CheckIcon,
	MinusIcon,
	Mouse,
	PlusIcon,
	RefreshCwIcon
} from "lucide-react"
import { AnimatePresence, m } from "motion/react"
import type { FC } from "react"

import { Button, KeyBind } from "@/components/ui"
import { Modal } from "@/components/ui/modal"
import { useDevice } from "@/libs/hooks"
import { DURATION, EASE_OUT } from "@/libs/motion"
import { cn } from "@/libs/utils"

interface Props {
	isSaving: boolean
	canReset: boolean
	canConfirm: boolean
	handleReset: () => void
	handleConfirm: () => void
}

export const AvatarCropFooter: FC<Props> = ({
	canConfirm,
	canReset,
	isSaving,
	handleConfirm,
	handleReset
}) => {
	const { isDesktop, isIOS } = useDevice()

	return (
		<Modal.Footer className={cn(isDesktop && "mb-3 flex-col! gap-5!")}>
			<div className="flex items-center">
				<AnimatePresence initial={false}>
					{canReset && !isSaving && (
						<m.div
							key="reset"
							initial={{ opacity: 0, width: 0, marginRight: 0 }}
							animate={{ opacity: 1, width: "auto", marginRight: 12 }}
							exit={{ opacity: 0, width: 0, marginRight: 0 }}
							transition={{
								duration: DURATION.base,
								ease: EASE_OUT,
								delay: 0.1
							}}
							className="shrink-0 overflow-hidden"
						>
							<Button
								variant="destructive-outline"
								className={cn(
									"p-2.75",
									isDesktop && "gap-1.5 hover:[&_svg]:rotate-180"
								)}
								onClick={handleReset}
							>
								<RefreshCwIcon size={18} className="transition-transform" />
								{isDesktop && "Сбросить"}
							</Button>
						</m.div>
					)}
				</AnimatePresence>

				<Button
					variant="default"
					className="flex-1 gap-1.5 px-2 py-3"
					disabled={!canConfirm || isSaving}
					isLoading={isSaving}
					onClick={handleConfirm}
				>
					<CheckIcon size={18} />
					Применить
				</Button>
			</div>

			{isDesktop && (
				<div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 sm:mt-0">
					<KeyBind
						keys={[
							isIOS ? "⌘" : "Ctrl",
							<>
								<PlusIcon size={13} />
								&nbsp;/&nbsp;
								<MinusIcon size={13} />
							</>
						]}
						description="масштаб"
					/>

					<KeyBind keys={[<Mouse size={13} />]} description="масштаб" />

					<KeyBind keys={["← / →"]} description="перемещение" />
				</div>
			)}
		</Modal.Footer>
	)
}
