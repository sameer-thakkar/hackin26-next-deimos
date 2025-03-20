export const getValidDates = (dates: string[] = []) => {
	return dates.filter(date => {
		const oneYearFromNow = new Date();
		oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);
		return new Date(date) <= oneYearFromNow && new Date(date) >= new Date();
	});
};
