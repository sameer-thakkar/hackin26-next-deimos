export const formatString = <T>(template: string, ...values: T[]): string => {
	return template.replace(
		/\{(\d+)\}/g,
		(_match: string, index: string): string =>
			String(values[parseInt(index)]),
	);
};
