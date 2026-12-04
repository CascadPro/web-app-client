import type {
	PointerEvent as ReactPointerEvent,
	WheelEvent as ReactWheelEvent
} from "react"

import type { Point } from "@/types/screens/avatar"

export interface AvatarCropDialogProps {
	file: File | null
	open: boolean
	onOpenChange: (open: boolean) => void
	onConfirm: (file: File) => Promise<void>
}

export interface PointerPosition extends Point {
	id: number
}

export interface CropPointerHandlers {
	onPointerDown: ReactPointerEvent<HTMLDivElement>
	onPointerMove: ReactPointerEvent<HTMLDivElement>
	onPointerUp: ReactPointerEvent<HTMLDivElement>
	onPointerCancel: ReactPointerEvent<HTMLDivElement>
	onWheel: ReactWheelEvent<HTMLDivElement>
}
