import { useState } from 'react';
import dynamic from 'next/dynamic';

import { Box } from '@headout/eevee';

import Conditional from 'Components/common/conditional';

import fetch from 'Utils/fetchWrapper';
import PlatformUtils from 'Utils/platformUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

import {
	CREATORS_CAMPAIGN_API_PATH,
	CREATORS_CAMPAIGN_PAGE_CONTENT_START_ID,
} from 'Constants/constants';

import { HeroSection } from './components/heroSection';
import { styles } from './styles';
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
const CreatorsCampaignReviews = dynamic(
	() =>
		import(
			/* webpackChunkName: "CreatorsCampaignReviews" */ './components/reviews'
		).then(mod => mod.CreatorsCampaignReviews),
	{ ssr: false },
);
const TopRecommendations = dynamic(() =>
	import(
		/* webpackChunkName: "TopRecommendations" */ './components/topRecommendations'
	).then(mod => mod.TopRecommendations),
);

export const CreatorsCampaign = ({
	campaignId,
	isSlotAvailable: initialIsSlotAvailable,
	deepLink,
	creditAmount,
	skipMinCartCheck,
	metadata,
}: TCreatorsCampaignProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const [isSlotAvailable, setIsSlotAvailable] = useState(
		initialIsSlotAvailable ?? false,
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
				deepLink={deepLink}
				signup={metadata?.signup}
				creditAmount={creditAmount}
				skipMinCartCheck={skipMinCartCheck}
				marqueeLabel={metadata?.marqueeLabel}
				onClaimSuccess={refreshCampaignStatus}
			/>
			<Box className={styles.sectionsWrapper}>
				<AboutHeadout />
				<Conditional if={isSlotAvailable}>
					<HowItWorks
						step1={metadata?.howItWorks?.step1}
						step2={metadata?.howItWorks?.step2}
						step3={metadata?.howItWorks?.step3}
					/>
				</Conditional>
				<PopularDestinations campaignId={campaignId} />
				<Conditional if={isDesktop}>
					<>
						<TopRecommendations />
						<CreatorsCampaignReviews />
					</>
				</Conditional>
			</Box>
			<Box id={CREATORS_CAMPAIGN_PAGE_CONTENT_START_ID} />
		</Box>
	);
};
