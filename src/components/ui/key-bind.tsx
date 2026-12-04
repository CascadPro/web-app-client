import type { FC, HTMLAttributes, ReactNode } from "react"

export interface KeyBindProps extends HTMLAttributes<HTMLDivElement> {
	keys: ReactNode[]
	description?: string
}

export const KeyBind: FC<KeyBindProps> = ({
	keys,
	description,
	className,
	...props
}) => {
	return (
		<div
			className={`inline-flex items-center gap-2 ${className ?? ""}`}
			{...props}
		>
			<div className="inline-flex items-center gap-1">
				{keys.map((key, index) => (
					<span
						key={`${key}-${index}`}
						className="inline-flex items-center gap-1"
					>
						{index > 0 && (
							<span className="text-on-surface-variant text-xs">+</span>
						)}

						<kbd className="ring-outline/20 bg-surface text-on-surface inline-flex h-5 min-w-5 items-center justify-center rounded-md px-1.5 text-sm uppercase shadow ring">
							{key}
						</kbd>
					</span>
				))}
			</div>

			{description && (
				<span className="text-on-surface-variant text-xs">
					—&nbsp;&nbsp;{description}
				</span>
			)}
		</div>
	)
}
