// TODO: Implement this elsewhere
import { getCitiesList } from 'Utils/cityUtils';

import { CURRENCY_CODES } from 'Constants/constants';

class Security {
	//Check if cookie is valid, matches again enum values
	static hasValidCityCode = async (cityCode: any) => {
		if (!cityCode) return true;

		const fetchCityCode = (city: any) => city.cityCode;

		return (
			getCitiesList()
				.then(cities => cities.map(fetchCityCode))
				.then(citiesCodeList => citiesCodeList.includes(cityCode))
				// @ts-expect-error TS(2345): Argument of type 'boolean' is not assignable to pa... Remove this comment to see the full error message
				.catch(false)
		);
	};

	static hasValidCurrencyCode = async (currentCurrency: any) => {
		return currentCurrency
			? CURRENCY_CODES.includes(String(currentCurrency).toUpperCase())
			: true;
	};

	static hasValidCookie = async (cookies: any) => {
		// Safe check, if cookies aren't initialized.
		if (typeof cookies === 'undefined') return true;
		const { currentCurrency, currentCityCode } = cookies;

		// A city is valid, either is 2 condition :-  It hasn't been set yet or It exist in our enum values
		const validCityCode = Security.hasValidCityCode(currentCityCode);

		// A currency is valid, either is 2 condition :-  It hasn't been set yet or It exist in our enum values
		const validCurrencyCode =
			Security.hasValidCurrencyCode(currentCurrency);

		const invalidCityCode = !(await validCityCode);
		const invalidCurrencyCode = !(await validCurrencyCode);

		if (invalidCityCode || invalidCurrencyCode)
			return Promise.resolve(false);
		return Promise.resolve(true);
	};
}
export default Security;
