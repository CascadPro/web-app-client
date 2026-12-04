"use client"

import type { FC, PointerEventHandler, WheelEventHandler } from "react"

import type { CropTransform, ImageSource } from "@/types/screens/avatar"

import { useAvatarCropViewport } from "../../hooks/useAvatarCropViewport"

interface Props {
	source: ImageSource | null
	transform: CropTransform
	viewportSize: number
	onPointerDown: PointerEventHandler<HTMLDivElement>
	onPointerMove: PointerEventHandler<HTMLDivElement>
	onPointerUp: PointerEventHandler<HTMLDivElement>
	onPointerCancel: PointerEventHandler<HTMLDivElement>
	onWheel: WheelEventHandler<HTMLDivElement>
}

export const CropViewport: FC<Props> = ({
	source,
	transform,
	viewportSize,
	onPointerDown,
	onPointerMove,
	onPointerUp,
	onPointerCancel,
	onWheel
}) => {
	const { canvasRef, maskId, cropRadius } = useAvatarCropViewport(
		source,
		transform,
		viewportSize
	)

	return (
		<div className="flex justify-center">
			<div
				className="relative size-[min(82vw,320px)] touch-none overflow-hidden rounded-xl bg-black"
				style={{ aspectRatio: "1 / 1" }}
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
				onPointerUp={onPointerUp}
				onPointerCancel={onPointerCancel}
				onWheel={onWheel}
				aria-label="Область кадрирования. Перемещайте изображение указателем."
				role="application"
				tabIndex={0}
			>
				<canvas
					ref={canvasRef}
					className="absolute inset-0 size-full"
					style={{
						width: "100%",
						height: "100%"
					}}
				/>

				<svg
					className="pointer-events-none absolute inset-0 size-full"
					viewBox={`0 0 ${viewportSize} ${viewportSize}`}
					preserveAspectRatio="none"
					aria-hidden="true"
				>
					<defs>
						<mask id={`crop-mask-${maskId}`}>
							<rect width={viewportSize} height={viewportSize} fill="white" />

							<circle
								cx={viewportSize / 2}
								cy={viewportSize / 2}
								r={cropRadius}
								fill="black"
							/>
						</mask>
					</defs>

					<rect
						width={viewportSize}
						height={viewportSize}
						className="bg-primary fill-surface/65"
						mask={`url(#crop-mask-${maskId})`}
					/>

					<circle
						cx={viewportSize / 2}
						cy={viewportSize / 2}
						r={cropRadius}
						className="fill-none stroke-white stroke-2"
					/>
				</svg>
			</div>
		</div>
	)
}
