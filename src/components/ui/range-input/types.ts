import type { InputHTMLAttributes, ReactNode } from "react"

export type RangeInputProps = Omit<
	InputHTMLAttributes<HTMLInputElement>,
	| "type"
	| "value"
	| "defaultValue"
	| "onChange"
	| "size"
	| "min"
	| "max"
	| "step"
> & {
	value?: number
	defaultValue?: number
	onValueChange?: (value: number) => void
	min?: number
	max?: number
	step?: number
	/** Видимый label. Если его нет — обязательно передай aria-label */
	label?: ReactNode
	description?: ReactNode
	error?: ReactNode
	/** Кастомный формат ("42%", "3 ч"). Используется и для aria-valuetext */
	formatValue?: (value: number) => string
	locale?: string
	showValue?: boolean
	showBubble?: boolean
	className?: string
}
