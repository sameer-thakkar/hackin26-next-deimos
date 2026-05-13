import { Box, Text } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import NavigationButtons from 'Components/desktop/navigationButtons';

import { useScrollArrows } from 'Hooks/useScrollArrows';
import PlatformUtils from 'Utils/platformUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { POPULAR_DESTINATIONS } from './constants';
import { DestinationCard } from './DestinationCard';
import { styles } from './styles';

const DESKTOP_VISIBLE_COUNT = 48;
const DESKTOP_SSR_COUNT = 6;

export const PopularDestinations = ({
	campaignId,
}: {
	campaignId?: string;
}) => {
	const isDesktop = PlatformUtils.isDesktop();
	const intl = useIntlAdapter();
	const {
		scrollRef,
		showLeftArrow,
		showRightArrow,
		prevSlide,
		nextSlide,
		updateArrows,
	} = useScrollArrows();

	return (
		<>
			<Conditional if={isDesktop}>
				<Box className={styles.desktopContainer}>
					<FeedSectionHeader
						onScrollIntoView={() => {}}
						title={intl.t(
							'CREATORS_CAMPAIGN.POPULAR_DESTINATIONS.TITLE',
						)}
					>
						<NavigationButtons
							showLeftArrow={showLeftArrow}
							showRightArrow={showRightArrow}
							prevSlide={prevSlide}
							nextSlide={nextSlide}
						/>
					</FeedSectionHeader>
					<div
						ref={scrollRef}
						className={styles.desktopGrid}
						onScroll={updateArrows}
					>
						{POPULAR_DESTINATIONS.slice(
							0,
							DESKTOP_VISIBLE_COUNT,
						).map((destination, index) => (
							<DestinationCard
								key={destination.href}
								{...destination}
								renderImageInServer={index < DESKTOP_SSR_COUNT}
								campaignId={campaignId}
							/>
						))}
					</div>
				</Box>
			</Conditional>

			<Conditional if={!isDesktop}>
				<Box className={styles.container}>
					<Text className={styles.title}>
						{intl.t('CREATORS_CAMPAIGN.POPULAR_DESTINATIONS.TITLE')}
					</Text>
					<Box className={styles.grid}>
						{POPULAR_DESTINATIONS.map((destination, index) => (
							<DestinationCard
								key={destination.href}
								{...destination}
								renderImageInServer={index < 4}
								campaignId={campaignId}
							/>
						))}
					</Box>
				</Box>
			</Conditional>
		</>
	);
};
