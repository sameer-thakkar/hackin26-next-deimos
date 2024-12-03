import type { TCurrencies, TCurrency } from '../api/currency';

export const getCurrencySymbolString = (code: string, localSymbol: string) =>
	code.trim() === localSymbol.trim()
		? code.trim()
		: `${code.trim()} ${localSymbol.trim()}`;

export const getCurrenciesMapFromList = (
	currenciesList: TCurrencies,
): { [key: string]: TCurrency } =>
	currenciesList.reduce((acc, currency) => {
		acc[currency.code] = currency;
		return acc;
	}, {} as ReturnType<typeof getCurrenciesMapFromList>);
