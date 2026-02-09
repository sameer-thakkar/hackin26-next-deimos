import React, { useCallback } from 'react';
import { useSelector } from 'react-redux';

import Conditional from 'Components/common/conditional';
import Blocks from 'Components/common/longformBlocks';

import { useFetchQuery } from 'Hooks/useFetchQuery';
import { getPayloadLongFormContent } from 'Utils/payloadUtils';
import {
	getCitiesMap,
	getCurrentCityCode,
	getCurrentLanguageCode,
} from 'Utils/stateUtils';

type TLfcWrapperProps = {
	payloadLongFormContent: any;
};

export const LfcWrapper: React.FC<TLfcWrapperProps> = ({
	payloadLongFormContent,
}) => {
	const currentCityCode = useSelector(getCurrentCityCode);
	const citiesMap = useSelector(getCitiesMap);
	const cityDisplayName = citiesMap?.[currentCityCode]?.displayName;
	const lang = useSelector(getCurrentLanguageCode);

	const payloadLongFormUID = `city-${currentCityCode}`;
	const fetcher = useCallback(async () => {
		return getPayloadLongFormContent({
			uid: payloadLongFormUID,
			draft: false,
			lang,
		});
	}, [payloadLongFormUID, lang]);
	const res = useFetchQuery([payloadLongFormUID], fetcher, {
		enabled: !payloadLongFormContent,
	});

	const { payloadData } = res.data || payloadLongFormContent || {};
	const payloadBlocks = payloadData?.data?.content?.blocks;

	return (
		<Conditional if={!res.loading && payloadBlocks}>
			<Blocks blocks={payloadBlocks} />
		</Conditional>
	);
};
