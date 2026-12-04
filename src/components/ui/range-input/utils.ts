// Intl.NumberFormat дорогой в создании — кэш на уровне модуля,
// общий для всех инстансов компонента.
const formatterCache = new Map<string, Intl.NumberFormat>()

export function getFormatter(locale: string | undefined, digits: number) {
	const key = `${locale ?? ""}|${digits}`
	let formatter = formatterCache.get(key)
	if (!formatter) {
		formatter = new Intl.NumberFormat(locale, {
			minimumFractionDigits: digits,
			maximumFractionDigits: digits
		})
		formatterCache.set(key, formatter)
	}
	return formatter
}

/** Количество знаков после запятой у шага: 0.25 -> 2 */
export function getDecimals(n: number) {
	const s = String(n)
	const i = s.indexOf(".")
	return i < 0 ? 0 : s.length - i - 1
}

export const clamp = (v: number, min: number, max: number) =>
	Math.min(max, Math.max(min, v))

export function valueToPercent(value: number, min: number, max: number) {
	return max > min ? ((value - min) / (max - min)) * 100 : 0
}

/** Привязка к сетке шага + борьба с ошибками float (0.1 + 0.2) */
export function snapToStep(
	raw: number,
	min: number,
	max: number,
	step: number
) {
	const safeStep = step > 0 ? step : 1
	const snapped = min + Math.round((raw - min) / safeStep) * safeStep
	const digits = Math.max(getDecimals(safeStep), getDecimals(min))
	return clamp(Number(snapped.toFixed(digits)), min, max)
}
