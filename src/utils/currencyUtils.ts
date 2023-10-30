const TOP_CURRENCIES_COUNT = 6;
export const getTopAndMoreCurrencies = (currencyCodesList: string[]) => [
	currencyCodesList.slice(0, TOP_CURRENCIES_COUNT),
	currencyCodesList
		.slice(TOP_CURRENCIES_COUNT)
		.sort((a, b) => a.localeCompare(b)),
];

export const getCurrencySymbolString = (code: string, localSymbol: string) =>
	code.trim() === localSymbol.trim()
		? code.trim()
		: `${code.trim()} ${localSymbol.trim()}`;

export const getCurrencyLocalSymbolByCode = (
	state: any,
	currencyCode: string,
) => {
	return state?.currencies?.currenciesMap?.[currencyCode]?.localSymbol;
};
