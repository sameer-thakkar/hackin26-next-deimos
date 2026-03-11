import { useState } from 'react';
import dynamic from 'next/dynamic';

import { Box } from '@headout/eevee';

import fetch from 'Utils/fetchWrapper';
import { getApiBaseUrl } from 'Utils/urlUtils';

import {
	CREATORS_CAMPAIGN_API_PATH,
	CREATORS_CAMPAIGN_PAGE_CONTENT_START_ID,
} from 'Constants/constants';

import { HeroSection } from './components/heroSection';
import type { TCreatorsCampaignProps } from './types';

const AboutHeadout = dynamic(() =>
	import(
		/* webpackChunkName: "AboutHeadout" */ './components/aboutHeadout'
	).then(mod => mod.AboutHeadout),
);
const HowItWorks = dynamic(() =>
	import(/* webpackChunkName: "HowItWorks" */ './components/howItWorks').then(
		mod => mod.HowItWorks,
	),
);
const PopularDestinations = dynamic(() =>
	import(
		/* webpackChunkName: "PopularDestinations" */ './components/popularDestinations'
	).then(mod => mod.PopularDestinations),
);

export const CreatorsCampaign = ({
	campaignId,
	isSlotAvailable: initialIsSlotAvailable,
}: TCreatorsCampaignProps) => {
	const [isSlotAvailable, setIsSlotAvailable] = useState(
		initialIsSlotAvailable,
	);

	const refreshCampaignStatus = async () => {
		if (!campaignId) return;

		try {
			const url = `${getApiBaseUrl()}${CREATORS_CAMPAIGN_API_PATH}/${encodeURIComponent(
				campaignId,
			)}`;
			const res = await fetch(url);
			if (res.ok) {
				const data = await res.json();
				setIsSlotAvailable(data?.status === 'ACTIVE');
			}
		} catch {
			// Keep current state on error
		}
	};

	return (
		<Box>
			<HeroSection
				campaignId={campaignId}
				isSlotAvailable={isSlotAvailable}
				onClaimSuccess={refreshCampaignStatus}
			/>
			<AboutHeadout />
			{isSlotAvailable && <HowItWorks />}
			<PopularDestinations campaignId={campaignId} />
			<Box id={CREATORS_CAMPAIGN_PAGE_CONTENT_START_ID} />
		</Box>
	);
};
