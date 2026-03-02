import { useMemo } from 'react';

import { Box, Text } from '@headout/eevee';
import { ItemCarouselSection } from '@headout/espeon/components/ItemCarouselSection';

import { strings } from 'Constants/strings';

import { AboutCard } from './AboutCard';
import { getAboutCards } from './constants';
import { carouselOverrideStyles, styles } from './styles';
import { TrustpilotCard } from './TrustpilotCard';

export const AboutHeadout = () => {
	const carouselItems = useMemo(() => {
		const aboutCards = getAboutCards();
		return [
			...aboutCards.map((card, index) => (
				<AboutCard
					key={card.title}
					{...card}
					className={index === 0 ? styles.firstCard : ''}
				/>
			)),
			<TrustpilotCard key='trustpilot' />,
		];
	}, []);

	return (
		<Box className={styles.aboutHeadoutContainer}>
			<Box className={styles.aboutHeadoutTitle}>
				<Text className={styles.aboutHeadoutTitleText}>
					{strings.CREATORS_CAMPAIGN.ABOUT_HEADOUT.TITLE}
				</Text>
			</Box>
			<ItemCarouselSection
				items={carouselItems}
				labels={{ seeAll: '' }}
				showSeeAll={false}
				showScrollArrows={false}
				slidesToShow={1}
				slideWidth='283px'
				disableSnap={false}
				overrideStyles={carouselOverrideStyles}
			/>
		</Box>
	);
};
