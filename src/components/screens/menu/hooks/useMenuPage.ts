import { useMemo, useState } from "react"

import type { UsersTransportHttpGetCurrentUserResponse } from "@/api/generated"
import { useCurrentUser } from "@/libs/query/hooks"
import { useAuthStore } from "@/store/auth"
import { ReactStateHook } from "@/types/base"

interface UseMenuPageReturn {
	fullname: string
	user: UsersTransportHttpGetCurrentUserResponse | undefined
	loading: boolean
	isOpen: boolean
	setIsOpen: ReactStateHook<boolean>
}

export const useMenuPage = (): UseMenuPageReturn => {
	const status = useAuthStore(state => state.status)

	const { data: user } = useCurrentUser()

	const [isOpen, setIsOpen] = useState<boolean>(false)

	const fullname = useMemo(() => {
		return `${user?.name ?? ""} ${user?.surname ?? ""} ${user?.last_name ?? ""}`
	}, [user?.name, user?.surname, user?.last_name])

	return {
		fullname,
		user,
		loading: status === "loading",
		isOpen,
		setIsOpen
	}
}
