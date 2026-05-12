import { useMemo } from 'react';

import { Box, Text } from '@headout/eevee';
import { ItemCarouselSection } from '@headout/espeon/components/ItemCarouselSection';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { AboutCard } from './AboutCard';
import { getAboutCards } from './constants';
import { carouselOverrideStyles, styles } from './styles';
import { TrustpilotCard } from './TrustpilotCard';

export const AboutHeadout = () => {
	const intl = useIntlAdapter();
	const carouselItems = useMemo(() => {
		const aboutCards = getAboutCards(intl);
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
	}, [intl]);

	return (
		<Box className={styles.aboutHeadoutContainer}>
			<Box className={styles.aboutHeadoutTitle}>
				<Text className={styles.aboutHeadoutTitleText}>
					{intl.t('CREATORS_CAMPAIGN.ABOUT_HEADOUT.TITLE')}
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
