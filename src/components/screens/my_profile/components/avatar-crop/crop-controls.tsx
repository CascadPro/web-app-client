"use client"

import {
	ExpandIcon,
	MinimizeIcon,
	RotateCcwIcon,
	RotateCwIcon,
	ZoomInIcon,
	ZoomOutIcon
} from "lucide-react"

import { Separator } from "@/components/ui"
import { Button } from "@/components/ui/button"
import { RangeInput } from "@/components/ui/range-input"
import { MAX_ZOOM, MIN_ZOOM } from "@/libs/utils/screens/profile/avatar"

interface Props {
	zoom: number
	disabled?: boolean
	onZoomChange: (zoom: number) => void
	onRotate: (degrees: number) => void
	handleFit: () => void
	handleFull: () => void
}

export function CropControls({
	zoom,
	disabled = false,
	onZoomChange,
	onRotate,
	handleFit,
	handleFull
}: Props) {
	return (
		<div className="mt-6 space-y-6">
			<div className="flex items-center justify-center gap-3 [&>button]:p-2">
				<Button
					variant="default-2"
					aria-label="Повернуть влево"
					disabled={disabled}
					onClick={() => onRotate(-90)}
				>
					<RotateCcwIcon size={20} />
				</Button>

				<Button
					variant="default-2"
					aria-label="Уменьшить"
					disabled={disabled || zoom <= MIN_ZOOM}
					onClick={() => onZoomChange(zoom - 0.1)}
				>
					<ZoomOutIcon size={20} />
				</Button>

				<Separator type="vertical" className="bg-outline/20 mx-2 h-6" />

				<Button
					variant="default-2"
					aria-label="По краям"
					disabled={disabled}
					onClick={handleFit}
				>
					<MinimizeIcon size={20} />
				</Button>

				<Button
					variant="default-2"
					aria-label="Полностью"
					disabled={disabled}
					onClick={handleFull}
				>
					<ExpandIcon size={20} />
				</Button>

				<Separator type="vertical" className="bg-outline/20 mx-2 h-6" />

				<Button
					variant="default-2"
					aria-label="Увеличить"
					disabled={disabled || zoom >= MAX_ZOOM}
					onClick={() => onZoomChange(zoom + 0.1)}
				>
					<ZoomInIcon size={20} />
				</Button>

				<Button
					variant="default-2"
					aria-label="Повернуть вправо"
					disabled={disabled}
					onClick={() => onRotate(90)}
				>
					<RotateCwIcon size={20} />
				</Button>
			</div>

			<div>
				<RangeInput
					id="avatar-crop-zoom"
					min={MIN_ZOOM * 100}
					max={MAX_ZOOM * 100}
					step={5}
					showValue={false}
					value={zoom * 100}
					disabled={disabled}
					onValueChange={value => onZoomChange(value / 100)}
				/>

				<div className="text-on-surface-variant flex justify-between text-xs">
					<span>10%</span>
					<span>500%</span>
				</div>
			</div>
		</div>
	)
}
