import { useCallback, useState } from "react"

import { logout as logoutApi } from "@/libs/auth"
import { AppRoutes } from "@/libs/constants"

import { isDev } from "../utils"

import { useNavigation } from "./use-navigation"

export const useLogout = (): [() => Promise<void>, boolean] => {
	const router = useNavigation()

	const [isLoading, setIsLoading] = useState<boolean>(false)

	const logoutFn = useCallback(async () => {
		try {
			setIsLoading(true)

			await logoutApi()

			setTimeout(() => router.replace(AppRoutes.LOGIN), 500)
		} catch (error) {
			if (isDev()) {
				console.error(error)
			}
		} finally {
			setIsLoading(false)
		}
	}, [router])

	return [logoutFn, isLoading]
}
