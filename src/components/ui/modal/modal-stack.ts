const stack: symbol[] = []

export const pushModal = (token: symbol) => {
	stack.push(token)

	return () => {
		const index = stack.lastIndexOf(token)

		if (index !== -1) stack.splice(index, 1)
	}
}

export const isTopModal = (token: symbol) => stack.at(-1) === token
