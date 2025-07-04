import React, { useEffect, useMemo, useRef } from 'react';

import { Text } from '@headout/eevee';

import type { TProductCardDataV2 } from 'Components/mobile/miniProductCard/types';
import MiniVerticalCard from 'Components/mobile/miniProductCard/verticalCard';
import { MiniVerticalProductCardSkeleton } from 'Components/mobile/miniProductCard/verticalCard/skeleton';
import { TOFU_MIN_EXP_CARDS_COUNT } from 'Components/mobile/topAttractionSectionV2/components/experienceCards/constants';
import { experienceCardStyles } from 'Components/mobile/topAttractionSectionV2/components/experienceCards/styles';
import type { TExperienceCardsProps } from 'Components/mobile/topAttractionSectionV2/components/experienceCards/types';
import TrackableViewportCta from 'Components/mobile/topAttractionSectionV2/components/trackableViewportCta';

import { RightArrowSvg } from 'Assets/svg/productPage';

import { throttle } from 'Utils/gen';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { PRODUCT_CARD_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

const ExperienceCards = ({
	isExperienceCardsVisible = false,
	productCards = [],
	totalExperiences,
	handleSeeAllCtaClick,
	cityCode,
	lang,
	collectionId,
	trackExperienceCardsScrolled,
	trackExperienceListExpanded,
	trackUserIntent,
}: TExperienceCardsProps) => {
	const experienceCardsContainerRef = useRef<HTMLDivElement>(null);
	const seeAllCtaRef = useRef(null);
	const styles = experienceCardStyles({
		isVisible: isExperienceCardsVisible,
	});

	useEffect(() => {
		if (isExperienceCardsVisible && experienceCardsContainerRef?.current) {
			experienceCardsContainerRef.current.scrollTo(0, 0);
			trackExperienceListExpanded?.();
		}
	}, [isExperienceCardsVisible]);

	const throttledScroll = useMemo(
		() => throttle(trackExperienceCardsScrolled, 400),
		[trackExperienceCardsScrolled],
	);

	useEffect(() => {
		const container = experienceCardsContainerRef.current;
		container?.addEventListener('scroll', throttledScroll);
		return () => container?.removeEventListener('scroll', throttledScroll);
	}, [throttledScroll]);

	const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
		handleSeeAllCtaClick(e);
		trackUserIntent?.();
	};

	return (
		<div
			className={styles.experienceCardsWrapper}
			data-qa-marker='qaid-experience-cards-wrapper'
		>
			<div className={styles.innerWrapper}>
				<div
					className={styles.arrow}
					aria-hidden='true'
					data-qa-marker='qaid-experience-cards-arrow'
				/>
				<Text
					className={styles.title}
					data-qa-marker='qaid-experience-cards-title'
				>
					{
						strings.TOFU_VERTICAL_COLLECTION_LAYOUT
							.EXPERIENCES_CARD_TITLE
					}
				</Text>
				<div
					className={styles.container}
					ref={experienceCardsContainerRef}
					data-qa-marker='qaid-experience-cards-container'
				>
					{totalExperiences > 0
						? productCards.map(
								(value: TProductCardDataV2, index: number) => (
									<MiniVerticalCard
										key={value.id || index}
										parentIdenfitier={
											PRODUCT_CARD_TYPE.TOP_10_TRENDING_THINGS_TO_DO
										}
										index={index}
										cardType={
											ANALYTICS_PROPERTIES.EXPERIENCE_CARD_IN_VERTICAL_COLLECTION_CARD
										}
										collectionRanking={index}
										trackUserIntent={trackUserIntent}
										{...value}
									/>
								),
						  )
						: Array.from({ length: 4 }).map((_, index) => (
								<MiniVerticalProductCardSkeleton
									className='product-card-wrap'
									key={index}
								/>
						  ))}

					{totalExperiences > TOFU_MIN_EXP_CARDS_COUNT && (
						<TrackableViewportCta
							ctaRef={seeAllCtaRef}
							trackEventsData={{
								cityCode,
								lang,
								eventName:
									ANALYTICS_EVENTS.SEE_ALL_EXPERIENCES_CTA_VIEWED,
								collectionId,
							}}
						>
							<div
								className={styles.viewAllCta}
								onClick={handleClick}
								data-qa-marker='qaid-experience-cards-see-all-cta'
							>
								<Text as='span' textStyle='cta.regular'>
									{strings.CMN_SEE_ALL}
								</Text>
								<RightArrowSvg />
							</div>
						</TrackableViewportCta>
					)}
				</div>
			</div>
		</div>
	);
};
export default React.memo(ExperienceCards);
