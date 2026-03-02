import Link from 'next/link';

import { Box, Text } from '@headout/eevee';

import Image from 'Components/common/image';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import { useCreatorCampaignTrackEvent } from '../../../hooks/useCreatorCampaignTrackEvent';
import { THINGS_TO_DO_PREFIX } from '../constants';

import { imageStyle, styles } from './styles';
import type { TDestinationCardProps } from './types';

export const DestinationCard = ({
	title,
	subtitle,
	imageURL,
	href,
	renderImageInServer,
	campaignId,
}: TDestinationCardProps) => {
	const trackCampaignEvent = useCreatorCampaignTrackEvent(campaignId);

	const handleClick = () => {
		const cityName = title.startsWith(THINGS_TO_DO_PREFIX)
			? title.slice(THINGS_TO_DO_PREFIX.length)
			: title;

		trackCampaignEvent({
			eventName: ANALYTICS_EVENTS.CREATORS_CAMPAIGN.CITY_CARD_CLICKED,
			[ANALYTICS_PROPERTIES.CREATORS_CAMPAIGN.CITY]: cityName,
		});
	};

	return (
		<Link
			prefetch={false}
			href={href}
			aria-label={title}
			onClick={handleClick}
		>
			<Box className={styles.card}>
				<Image
					src={imageURL}
					width={200}
					height={200}
					density={2}
					alt={title}
					priority={renderImageInServer}
					style={imageStyle}
				/>
				<Box className={styles.textContainer}>
					<Text className={styles.title}>{title}</Text>
					<Text className={styles.subtitle}>{subtitle}</Text>
				</Box>
			</Box>
		</Link>
	);
};
