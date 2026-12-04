"use client"

import { useEffect } from "react"

import { useLatest } from "@/libs/hooks"

/** Клавиатурные команды диалога, пока он открыт. Хендлер хранится в ref — подписка не пересоздаётся */
export function useDialogKeyboard(
	open: boolean,
	onKeyboard: (event: KeyboardEvent) => void
) {
	const handlerRef = useLatest(onKeyboard)

	useEffect(() => {
		if (!open) return

		const handleKeyDown = (event: KeyboardEvent) => handlerRef.current(event)

		window.addEventListener("keydown", handleKeyDown)

		return () => window.removeEventListener("keydown", handleKeyDown)
	}, [open, handlerRef])
}
