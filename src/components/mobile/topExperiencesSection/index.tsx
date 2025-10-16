import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useZStore } from 'Zustand/ZustandProvider';

import { getProductListParamKey } from 'Containers/mobile/cityPage/utils';

import RenderOneOf from 'Components/common/renderOneOf';
import ExperiencesSection from 'Components/mobile/experiencesSection';
import { ExperiencesSectionLoader } from 'Components/mobile/experiencesSection/components/ExperiencesSectionLoader';

import { getCityDisplayName } from 'Utils/cityUtils';
import { getApiCurrencyParameter } from 'Utils/fetchUtils';
import {
	getCitiesMap,
	getCurrentCityCode,
	getCurrentCurrency,
	getCurrentLanguageCode,
} from 'Utils/stateUtils';

import { ENTITY_TYPE } from 'Constants/analytics';
import { SORT_MODE_KEY } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { MIN_EXPERIENCES_TO_DISPLAY_TOP_EXPERIENCES } from './constants';

export const TopExperiencesSection = () => {
	const cityCode = useSelector(getCurrentCityCode);
	const cityDisplayName = useSelector(state =>
		getCityDisplayName(getCitiesMap(state), cityCode),
	);
	const currency = useSelector(getCurrentCurrency);
	const currencyParam = useSelector(state =>
		getApiCurrencyParameter(state, currency),
	);
	const lang = useSelector(getCurrentLanguageCode);
	const paramKey = getProductListParamKey({
		entityType: ENTITY_TYPE.CITY,
		entityId: cityCode,
		sortType: SORT_MODE_KEY.RECOMMENDED,
		filterType: '',
	});
	const productCardIds = useZStore(state => state.productList[paramKey]);

	const loadRecommendedProductsByCity = useZStore(
		state => state.loadRecommendedProductsByCity,
	);

	useEffect(() => {
		if (productCardIds) return;
		loadRecommendedProductsByCity({
			key: paramKey,
			lang: lang,
			currencyParam,
			cityCode: cityCode,
			sortType: SORT_MODE_KEY.RECOMMENDED,
		});
	}, [cityCode, lang, currency, paramKey, productCardIds]);

	if (productCardIds?.length < MIN_EXPERIENCES_TO_DISPLAY_TOP_EXPERIENCES) {
		return null;
	}

	return (
		<RenderOneOf positionalConditions={[!!productCardIds, !productCardIds]}>
			<ExperiencesSection
				sectionTitle={strings.formatString(
					strings.TOP_EXPERIENCES_IN_CITY,
					cityDisplayName,
				)}
				entityType={ENTITY_TYPE.CITY}
				entityId={cityCode}
				sortType={SORT_MODE_KEY.RECOMMENDED}
				filterType=''
				enableProductCardViewEvent={false}
			/>
			<ExperiencesSectionLoader />
		</RenderOneOf>
	);
};
