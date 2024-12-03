import React from 'react';
import { headers } from 'next/headers';
import { fetchCurrencies } from 'app/src/api/currency';
import { fetchLanguages } from 'app/src/api/language';

import { getCFCountryCode } from 'ServerUtils/headers';

import HeaderWrapper from './wrapper';

const HeaderElements = async () => {
	const headersList = headers();
	const host = headersList.get('host') as string;
	const countryCode = getCFCountryCode();

	const [languages, [currencies, geoLocationCurrency]] = await Promise.all([
		fetchLanguages(),
		fetchCurrencies({
			countryCode,
		}),
	]);

	return (
		<HeaderWrapper
			host={host}
			languages={languages}
			currencies={currencies}
			geoLocationCurrency={geoLocationCurrency}
		/>
	);
};

export default HeaderElements;
