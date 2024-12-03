import React from 'react';

import type { PositionProperties } from 'Components/common/bgGradientLayer/types';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import { strings } from 'Constants/strings';

import ItinerariesBlogCard from '../itineraryBlogCard';
import MobileCarousel from '../mobileCarousel';

import { ITINERARY_BLOGS_CARD_STYLES, ITINERARY_BLOGS_DATA } from './constants';
import { itinerariesBlogSectionStyles } from './styles';

const ItinerariesBlogSection = ({
	cityCode,
	onScrollIntoView,
}: {
	cityCode: string;
	onScrollIntoView?: (ref: any) => void;
}) => {
	const styles = itinerariesBlogSectionStyles();
	return (
		<div className={styles.container}>
			<TrackScrollIntoView callback={onScrollIntoView}>
				<h2
					className={
						styles.sectionTitle + ' core-section-header-container'
					}
				>
					{strings.HANDPICKED_ITINERARIES}
				</h2>
			</TrackScrollIntoView>
			<MobileCarousel gap='small' gridSpace='small'>
				{ITINERARY_BLOGS_CARD_STYLES.map(
					(cardStyles, index) =>
						ITINERARY_BLOGS_DATA?.[cityCode][
							cardStyles.daysCount
						] && (
							<ItinerariesBlogCard
								key={cardStyles.daysCount}
								daysCount={cardStyles.daysCount}
								solidColor={cardStyles.solidColor}
								gradientColor={cardStyles.gradientColor}
								positions={
									cardStyles.positions as PositionProperties[]
								}
								dimensions={cardStyles.dimensions}
								blurLevel={cardStyles.blurLevel}
								bagIcon={cardStyles.BagIcon}
								fontColor={cardStyles.fontColor}
								url={
									ITINERARY_BLOGS_DATA[cityCode][
										cardStyles.daysCount
									]
								}
								pageTurnIcon={cardStyles.PageTurnIcon}
								index={index}
							/>
						),
				)}
			</MobileCarousel>
		</div>
	);
};

export default ItinerariesBlogSection;
