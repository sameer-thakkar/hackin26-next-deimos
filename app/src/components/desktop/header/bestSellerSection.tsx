import type { TCollection } from 'app/src/api/collection';
import { fetchCollections } from 'app/src/api/collection';
import { showCategories } from 'app/src/utils/category';
import {
	getCityCodeFromCookies,
	getCurrencyCodeFromCookies,
	getLanguageCodeFromParams,
} from 'app/src/utils/headers';
import { getDictionary } from 'app/src/utils/localization';

import { GLOBAL_CITY_CODE } from 'Constants/constants';

import BestSellerLink from './bestSellerLink';
import { bestSeller } from './styles';

type Props = {
	host: string;
	languageParam: string;
};

const BestSellerSection = async ({ host, languageParam }: Props) => {
	const currencyCode = await getCurrencyCodeFromCookies();
	const languageCode = getLanguageCodeFromParams({ languageParam });
	const cityCode = getCityCodeFromCookies();

	if (!showCategories({ host })) return null;

	const [collections, dictionary] = await Promise.all([
		fetchCollections({ cityCode, languageCode, currencyCode }),
		getDictionary({ lang: languageCode }),
	]);
	const topThreeCollections = (collections as Array<TCollection>).slice(0, 3);
	const bestSellerUrl = `/${
		languageCode === 'en' ? '' : `${languageCode}/`
	}tours/${cityCode !== GLOBAL_CITY_CODE ? cityCode : 'new-york'}/`;

	return (
		<div className={bestSeller} data-qa-marker={'best-selller-section'}>
			<BestSellerLink
				text={dictionary.HD_BEST_SELLERS}
				url={bestSellerUrl}
			/>
			{topThreeCollections.map((collection, index) => (
				<BestSellerLink
					key={index}
					text={collection.displayName}
					url={collection.urlSlugs[languageCode.toUpperCase()]}
				/>
			))}
		</div>
	);
};

export default BestSellerSection;
