import { useRef } from 'react';

import { Box } from '@headout/eevee';
import type { TSwiperRefActions } from '@headout/espeon/components/common/CustomSwiper';

import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ProductCardList from 'Components/common/productCardList';
import NavigationButtons from 'Components/desktop/navigationButtons';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { getProductIdListFromTag } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	GLOBAL_HEADOUT_PICKS_TAG,
	HEADOUT_PICKS_EXPERIENCES,
	TOP_RECOMMENDATIONS_QA_MARKER,
} from 'Constants/constants';

import { styles } from './styles';

const TOP_RECOMMENDATIONS_ARIA_LABEL =
	"Headout's top recommendations carousel. Use left and right arrow keys to navigate through recommendations.";

export const TopRecommendations = () => {
	const intl = useIntlAdapter();
	const carouselRef = useRef<TSwiperRefActions | null>(null);
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();

	const productIds = useAppSelector(state =>
		getProductIdListFromTag(state, GLOBAL_HEADOUT_PICKS_TAG)?.slice(
			0,
			HEADOUT_PICKS_EXPERIENCES,
		),
	);

	if (!productIds?.length) return null;

	return (
		<Box className={styles.container}>
			<FeedSectionHeader
				onScrollIntoView={() => {}}
				title={intl.t('CTP_CFP_HEADOUT_PICKS.title')}
			>
				<NavigationButtons
					showLeftArrow={showLeftArrow}
					showRightArrow={showRightArrow}
					prevSlide={carouselRef.current?.prevSlide}
					nextSlide={carouselRef.current?.nextSlide}
				/>
			</FeedSectionHeader>
			<Box className={styles.carouselWrapper}>
				<ProductCardList
					productIds={productIds}
					showCityName
					productCarouselRef={carouselRef}
					onSlideChanged={onSlideChanged}
					parentIdentifier={TOP_RECOMMENDATIONS_QA_MARKER}
					ariaListLabel={TOP_RECOMMENDATIONS_ARIA_LABEL}
				/>
			</Box>
		</Box>
	);
};
