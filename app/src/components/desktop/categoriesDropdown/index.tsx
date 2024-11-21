import { fetchCategoriesByCityCode } from 'app/src/api/category';
import { fetchCities } from 'app/src/api/city';
import { fetchCollections, type TCollection } from 'app/src/api/collection';
import { fetchCurrencies } from 'app/src/api/currency';
import {
	checkIfDesktop,
	getCFCountryCode,
	getCityCodeFromCookies,
	getCurrencyCodeFromCookies,
	getLanguageCodeFromParams,
} from 'app/src/utils/headers';
import { getDictionary } from 'app/src/utils/localization';

import Dropdown from './dropdown';

type TProps = {
	languageParam: string;
};

const CategoriesDropdown = async ({ languageParam }: TProps) => {
	const currencyCode = await getCurrencyCodeFromCookies();
	const isDesktop = checkIfDesktop();
	const languageCode = getLanguageCodeFromParams({ languageParam });
	const cityCode = getCityCodeFromCookies();
	const cloudfrontCountryCode = getCFCountryCode();

	const [collections, categoriesInfo, cities, currencyResult] =
		await Promise.all([
			fetchCollections({ cityCode, languageCode, currencyCode }),
			fetchCategoriesByCityCode({ cityCode, languageCode }),
			fetchCities({ isDesktop, languageCode }),
			fetchCurrencies({
				countryCode: cloudfrontCountryCode,
				cookieCurrency: currencyCode,
			}),
			getDictionary({ lang: languageCode }),
		]);
	const [currencies] = currencyResult;
	const { categories } = categoriesInfo;

	return (
		<Dropdown
			cityCode={cityCode}
			languageCode={languageCode}
			collections={collections as Array<TCollection>}
			categories={categories}
			cities={cities}
			currencies={currencies}
		/>
	);
};

export default CategoriesDropdown;
