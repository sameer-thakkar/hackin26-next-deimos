import { Suspense } from 'react';
import { headers } from 'next/headers';
import { fetchCurrencies } from 'app/src/api/currency';
import { fetchLanguages } from 'app/src/api/language';

import { getCFCountryCode } from 'ServerUtils/headers';

import LoginModal from '../../common/loginModal';
import CategoriesDropdown from '../categoriesDropdown';

import BestSellerSection from './bestSellerSection';
import HeaderFirstRow from './firstRow';
import HeaderSecondRow from './secondRow';
import { headerFirstRow, headerRecipe } from './styles';
import TextShimmer from './textShimmer';
import type { TProps } from './types';

const Header = async ({ languageParam }: TProps) => {
	const headersList = headers();
	const host = headersList.get('host') as string;
	const countryCode = getCFCountryCode();

	const [languages, [currencies, geolocationCurrency]] = await Promise.all([
		fetchLanguages(),
		fetchCurrencies({
			countryCode,
		}),
	]);

	const { wrapper, container } = headerRecipe();

	return (
		<header className={wrapper}>
			<div className={container}>
				<div className={headerFirstRow}>
					<HeaderFirstRow
						host={host}
						languages={languages}
						currencies={currencies}
						geolocationCurrency={geolocationCurrency}
					/>
				</div>

				<HeaderSecondRow>
					<Suspense fallback={<TextShimmer />}>
						<CategoriesDropdown languageParam={languageParam} />
						<BestSellerSection
							host={host}
							languageParam={languageParam}
						/>
					</Suspense>
				</HeaderSecondRow>
			</div>
			<LoginModal host={host} />
		</header>
	);
};

export default Header;
