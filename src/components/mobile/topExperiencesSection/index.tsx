import { useEffect } from 'react';
import { shallow } from 'zustand/shallow';
import { useZStore } from 'Zustand/ZustandProvider';

import { getProductListParamKey } from 'Containers/mobile/cityPage/utils';

import RenderOneOf from 'Components/common/renderOneOf';
import ExperiencesSection from 'Components/mobile/experiencesSection';
import { ExperiencesSectionLoader } from 'Components/mobile/experiencesSection/components/ExperiencesSectionLoader';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getApiCurrencyParameter } from 'Utils/fetchUtils';
import { getCurrentCurrency, getCurrentLanguageCode } from 'Utils/stateUtils';
import { selectCurrentCityContext } from 'Utils/zustandUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ENTITY_TYPE } from 'Constants/analytics';
import { SORT_MODE_KEY } from 'Constants/constants';

import { MIN_EXPERIENCES_TO_DISPLAY_TOP_EXPERIENCES } from './constants';

export const TopExperiencesSection = () => {
	const intl = useIntlAdapter();
	const { currentCityCode, currentCity } = useZStore(
		selectCurrentCityContext,
		shallow,
	);
	const cityCode = currentCityCode ?? '';
	const cityDisplayName = currentCity?.displayName ?? '';
	const currency = useAppSelector(getCurrentCurrency);
	const currencyParam = useAppSelector(state =>
		getApiCurrencyParameter(state, currency),
	);
	const lang = useAppSelector(getCurrentLanguageCode);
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
	}, [
		cityCode,
		currencyParam,
		lang,
		loadRecommendedProductsByCity,
		paramKey,
		productCardIds,
	]);

	if (productCardIds?.length < MIN_EXPERIENCES_TO_DISPLAY_TOP_EXPERIENCES) {
		return null;
	}

	return (
		<RenderOneOf positionalConditions={[!!productCardIds, !productCardIds]}>
			<ExperiencesSection
				sectionTitle={intl.formatMessage(
					'TOP_EXPERIENCES_IN_CITY',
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
