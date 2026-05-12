export function parseHSIDMessage(data: unknown) {
	if (typeof data === 'object' && data && 'hsid' in data) {
		const hsid = (data as { hsid?: unknown }).hsid;
		return { hsid: typeof hsid === 'string' ? hsid : null };
	}

	if (typeof data === 'string') {
		try {
			const parsed = JSON.parse(data) as { hsid?: unknown };
			return {
				hsid: typeof parsed.hsid === 'string' ? parsed.hsid : null,
			};
		} catch {
			return { hsid: null };
		}
	}

	return { hsid: null };
}
