import React, { useCallback } from 'react';
import { getCitiesMap, getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import Conditional from 'Components/common/conditional';
import Blocks from 'Components/common/longformBlocks';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useFetchQuery } from 'Hooks/useFetchQuery';
import { getPayloadLongFormContent } from 'Utils/payloadUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

type TLfcWrapperProps = {
	payloadLongFormContent: any;
};

export const LfcWrapper: React.FC<TLfcWrapperProps> = ({
	payloadLongFormContent,
}) => {
	const currentCityCode = useZStore(getCurrentCityCode) || '';
	const citiesMap = useZStore(getCitiesMap);
	const cityDisplayName = citiesMap?.[currentCityCode]?.displayName;
	const lang = useAppSelector(getCurrentLanguageCode);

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
