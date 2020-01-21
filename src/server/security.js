import { CITIES, CURRENCY_CODES } from 'Constants/constants';
class Security {
	//Check if cookie is valid, matches again enum values
	static hasValidCityCode = cityCode => {
		return cityCode
			? typeof CITIES[cityCode.toUpperCase()] !== 'undefined'
			: true;
	};
	static hasValidCurrencyCode = currentCurrency => {
		return currentCurrency
			? CURRENCY_CODES.includes(String(currentCurrency).toUpperCase())
			: true;
	};
	static hasValidCookie = cookies => {
		// Safe check, if cookies aren't initialized.
		if (typeof cookies === 'undefined') return true;
		const { currentCurrency, currentCityCode } = cookies;
		// A city is valid, either is 2 condition :-  It hasn't been set yet or It exist in our enum values
		const invalidCityCode = !Security.hasValidCityCode(currentCityCode);
		// A currency is valid, either is 2 condition :-  It hasn't been set yet or It exist in our enum values
		const invalidCurrencyCode = !Security.hasValidCurrencyCode(
			currentCurrency,
		);
		if (invalidCityCode || invalidCurrencyCode) return false;
		return true;
	};
}
export default Security;
