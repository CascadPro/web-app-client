"use client"

import { m } from "motion/react"
import {
	type ChangeEvent,
	type FocusEvent,
	forwardRef,
	memo,
	type PointerEvent,
	useCallback,
	useId,
	useImperativeHandle,
	useMemo,
	useRef,
	useState
} from "react"

import { useControllableState } from "@/libs/hooks"
import { INSTANT, SPRING_SOFT, useReduceMotion } from "@/libs/motion"
import { cn } from "@/libs/utils"

import { useFocusVisible } from "./hooks/useFocusVisible"
import { useRangeMotion } from "./hooks/useRangeMotion"
import { useRangePointer } from "./hooks/useRangePointer"
import { RangeBubble } from "./range-bubble"
import type { RangeInputProps } from "./types"
import { clamp, getDecimals, getFormatter, valueToPercent } from "./utils"

const DEFAULT_MIN = 0
const DEFAULT_MAX = 100
const DEFAULT_STEP = 1

const RangeInputBase = forwardRef<HTMLInputElement, RangeInputProps>(
	function RangeInput(
		{
			id: idProp,
			value: valueProp,
			defaultValue,
			onValueChange,
			min = DEFAULT_MIN,
			max = DEFAULT_MAX,
			step = DEFAULT_STEP,
			label,
			description,
			error,
			formatValue,
			locale,
			showValue = true,
			showBubble = true,
			disabled,
			className,
			onFocus,
			onBlur,
			"aria-describedby": describedByProp,
			...rest
		},
		forwardedRef
	) {
		const reactId = useId()
		const id = idProp ?? reactId
		const descId = `${id}-desc`
		const errId = `${id}-err`

		const inputRef = useRef<HTMLInputElement>(null)
		const trackRef = useRef<HTMLDivElement>(null)
		useImperativeHandle(
			forwardedRef,
			() => inputRef.current as HTMLInputElement
		)

		const reduceMotion = useReduceMotion()

		/* ---- состояние ---- */
		const [rawValue, setValue] = useControllableState<number>({
			value: valueProp,
			defaultValue: defaultValue ?? min,
			onChange: onValueChange
		})
		const value = clamp(rawValue, min, max)
		const pct = valueToPercent(value, min, max)

		const [dragging, setDragging] = useState(false)
		const [hovered, setHovered] = useState(false)
		const focus = useFocusVisible()

		const display = useMemo(
			() =>
				formatValue
					? formatValue(value)
					: getFormatter(locale, getDecimals(step)).format(value),
			[formatValue, value, locale, step]
		)

		/* ---- анимация и указатель ---- */
		const { progress, x, scaleX } = useRangeMotion({
			pct,
			dragging,
			reduceMotion,
			trackRef
		})

		const pointer = useRangePointer({
			trackRef,
			inputRef,
			value,
			min,
			max,
			step,
			disabled,
			onValueChange: setValue,
			onProgress: p => progress.set(p),
			onDraggingChange: setDragging
		})

		/* ---- хендлеры ---- */
		const handleChange = useCallback(
			(e: ChangeEvent<HTMLInputElement>) =>
				setValue(e.currentTarget.valueAsNumber),
			[setValue]
		)

		const handleFocus = useCallback(
			(e: FocusEvent<HTMLInputElement>) => {
				focus.onFocus(e)
				onFocus?.(e)
			},
			[focus, onFocus]
		)

		const handleBlur = useCallback(
			(e: FocusEvent<HTMLInputElement>) => {
				focus.onBlur()
				onBlur?.(e)
			},
			[focus, onBlur]
		)

		const handleEnter = useCallback((e: PointerEvent<HTMLDivElement>) => {
			if (e.pointerType === "mouse") setHovered(true)
		}, [])
		const handleLeave = useCallback(() => setHovered(false), [])

		/* ---- a11y ---- */
		const describedBy =
			[describedByProp, description ? descId : null, error ? errId : null]
				.filter(Boolean)
				.join(" ") || undefined

		const bubbleVisible =
			showBubble && !disabled && (dragging || focus.focusVisible || hovered)

		return (
			<div className={cn("flex w-full flex-col gap-1", className)}>
				{(label || showValue) && (
					<div className="flex items-baseline justify-between gap-4">
						{label ? (
							<label
								htmlFor={id}
								className={cn(
									"text-primary text-sm font-medium",
									disabled && "opacity-50"
								)}
							>
								{label}
							</label>
						) : (
							<span />
						)}
						{showValue && (
							// aria-hidden: значение уже озвучивается через aria-valuetext
							<span
								aria-hidden="true"
								className="text-secondary text-sm tabular-nums"
							>
								{display}
							</span>
						)}
					</div>
				)}

				<div className={cn("relative w-full", disabled && "opacity-50")}>
					{/*
            Скрытый, но фокусируемый нативный input: клавиатура, скринридеры
            (в т.ч. VoiceOver/TalkBack жесты), name/form и валидация —
            всё нативное. Указатель обрабатывает hit-зона ниже.
          */}
					<input
						{...rest}
						ref={inputRef}
						id={id}
						type="range"
						min={min}
						max={max}
						step={step}
						value={value}
						disabled={disabled}
						onChange={handleChange}
						onFocus={handleFocus}
						onBlur={handleBlur}
						aria-valuetext={display}
						aria-describedby={describedBy}
						aria-invalid={error ? true : undefined}
						className="peer sr-only"
					/>

					{/* Hit-зона 44px (цель касания) + touch-none: браузер не перехватывает жест под скролл */}
					<div
						aria-hidden="true"
						{...pointer}
						onPointerEnter={handleEnter}
						onPointerLeave={handleLeave}
						className={cn(
							"relative h-11 w-full touch-none select-none",
							disabled ? "cursor-not-allowed" : "cursor-pointer",
							"peer-focus-visible:**:data-thumb:ring-primary peer-focus-visible:**:data-thumb:ring-2",
							"peer-focus-visible:**:data-thumb:ring-offset-surface peer-focus-visible:**:data-thumb:ring-offset-2"
						)}
					>
						{/* Рабочая зона: центр thumb ходит от левого до правого края */}
						<div ref={trackRef} className="absolute inset-x-3 inset-y-0">
							{/* Трек — единственное стеклянное место: он статичен, blur не дорогой */}
							<div className="bg-surface-variant absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 overflow-hidden rounded-full">
								<m.div
									style={{ scaleX }}
									className="bg-primary absolute inset-0 origin-left rounded-full will-change-transform forced-colors:bg-[Highlight]"
								/>
							</div>

							<m.div
								style={{ x }}
								className="absolute top-1/2 left-0 -mt-3 -ml-3 size-6 will-change-transform"
							>
								<m.div
									data-thumb=""
									animate={{
										scaleX: dragging ? 1.75 : 1,
										scaleY: dragging ? 0.9 : 1
									}}
									style={{
										borderRadius: dragging ? "0.45rem" : 9999
									}}
									transition={reduceMotion ? INSTANT : SPRING_SOFT}
									className={cn(
										"glass-highlight bg-surface grid size-full place-items-center transition-colors will-change-auto forced-colors:bg-[ButtonFace]",
										dragging ? "glass-thick scrim opacity-95!" : "glass-pearl"
									)}
								/>

								<RangeBubble
									visible={bubbleVisible}
									reduceMotion={reduceMotion}
								>
									{display}
								</RangeBubble>
							</m.div>
						</div>
					</div>
				</div>

				{description && !error && (
					<p id={descId} className="text-secondary text-xs">
						{description}
					</p>
				)}
				{error && (
					<p id={errId} className="text-xs text-red-500">
						{error}
					</p>
				)}
			</div>
		)
	}
)

export const RangeInput = memo(RangeInputBase)
RangeInput.displayName = "RangeInput"
