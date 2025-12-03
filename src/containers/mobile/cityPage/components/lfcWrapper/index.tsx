import React, { useCallback } from 'react';
import { useSelector } from 'react-redux';

import Conditional from 'Components/common/conditional';
import LongFormContent from 'Components/common/longFormContent';

import { useFetchQuery } from 'Hooks/useFetchQuery';
import { getPrismicSlicesFromApi } from 'Utils/prismicUtils';
import {
	getCitiesMap,
	getCurrentCityCode,
	getCurrentLanguageCode,
} from 'Utils/stateUtils';

import { lfcWrapperStyles } from './styles';

type TLfcWrapperProps = {
	prismicLongFormContent: any;
};

export const LfcWrapper: React.FC<TLfcWrapperProps> = ({
	prismicLongFormContent,
}) => {
	const currentCityCode = useSelector(getCurrentCityCode);
	const citiesMap = useSelector(getCitiesMap);
	const cityDisplayName = citiesMap?.[currentCityCode]?.displayName;
	const lang = useSelector(getCurrentLanguageCode);

	const prismicLongFormUID = `city-${currentCityCode}`;
	const fetcher = useCallback(async () => {
		const host = window?.location?.host || '';
		return getPrismicSlicesFromApi({
			uid: prismicLongFormUID,
			lang,
			host,
		});
	}, [prismicLongFormUID, lang]);
	const res = useFetchQuery([prismicLongFormUID], fetcher, {
		enabled: !prismicLongFormContent,
	});

	const { slices, lfcSuffixOverride, wrapInFAQSchema } =
		res.data || prismicLongFormContent || {};

	return (
		<Conditional if={!res.loading && slices}>
			<LongFormContent
				className={lfcWrapperStyles}
				slices={slices}
				lfcSuffixOverride={lfcSuffixOverride}
				entityDisplayName={cityDisplayName}
				wrapInFAQSchema={wrapInFAQSchema}
			/>
		</Conditional>
	);
};
