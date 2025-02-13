import React, { useEffect, useRef } from 'react';
import { useRouter } from 'next/router';

import { Text } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import ExperienceCards from 'Components/mobile/topAttractionSectionV2/components/experienceCards';
import { useCollectionAnalytics } from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionCard/hooks/useCollectionAnalytics';
import { useCollectionData } from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionCard/hooks/useCollectionData';
import { verticalCardStyles } from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionCard/styles';
import type { TVerticalCollectionCardProps } from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionCard/types';
import {
	getCollectionImages,
	getFormattedPrice,
} from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionCard/utils';
import { useContainerVisible } from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionsCards/hooks/useContainerVisible';

import { StarSvg } from 'Assets/svg/feedPage';
import { DownNoTailArrowSvg } from 'Assets/svg/tourListPage';

import useOnScreen from 'Hooks/useOnScreen';
import { truncateNumber } from 'Utils/gen';

import { COLLECTION_CARD_RANK_FONTS } from 'Constants/constants';
import { strings } from 'Constants/strings';

const VerticalCollectionCard = ({
	collectionInfo,
	index,
	lang,
	parentIdentifier,
	sectionDataPayload = {},
	handleCardClick,
	isExperienceCardsVisible = false,
}: TVerticalCollectionCardProps) => {
	const cardRef = useRef<HTMLDivElement | null>(null);
	const router = useRouter();
	const isOnScreen = useOnScreen({ ref: cardRef, options: { threshold: 1 } });

	const {
		cardImageUrl,
		displayName,
		subtext,
		urlSlugs,
		id: collectionId,
		cityCode,
		ratingsInfo: ratings,
		startingPrice,
	} = collectionInfo;

	const {
		products,
		lastMonthBookingCount,
		currenciesMap,
		collectionUrlHref,
	} = useCollectionData(collectionId, cityCode, urlSlugs, lang);
	const isCollectionCardVisible = useContainerVisible(cardRef);

	const {
		trackCardClick,
		trackCardView,
		trackSeeAllExperiences,
		trackExperienceCardsScrolled,
		trackExperienceListExpanded,
	} = useCollectionAnalytics({
		collectionId,
		displayName,
		cityCode,
		index,
		parentIdentifier,
		sectionDataPayload,
	});

	const { productCards = [], total: totalProducts } = products || {};
	const { firstUserImage, secondUserImage } =
		getCollectionImages(displayName);

	const priceLabel = startingPrice
		? `${strings.FROM} ${getFormattedPrice(startingPrice, currenciesMap)}`
		: '';

	useEffect(() => {
		if (isOnScreen) {
			trackCardView();
		}
	}, [isOnScreen]);

	const handleSeeAllExperiencesClick = (e: React.MouseEvent) => {
		e.preventDefault();
		e.stopPropagation();
		trackSeeAllExperiences();
		router.push(collectionUrlHref);
	};

	const handleCollectionCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
		e.preventDefault();
		e.stopPropagation();
		trackCardClick();
		handleCardClick?.(e);
	};

	const styles = verticalCardStyles();

	return (
		<div
			id={`vertical-collection-card-${index}`}
			onClick={handleCollectionCardClick}
		>
			<div ref={cardRef} className={styles.card}>
				<div className={styles.imageContainer}>
					{index + 1 && (
						<Text as='span' className={styles.rankContainer}>
							<Image
								className={styles.imageStyles}
								src={COLLECTION_CARD_RANK_FONTS[index]}
								width={26}
								height={30}
								alt={'rank-' + (index + 1)}
							/>
						</Text>
					)}
					<Image
						className={styles.imageStyles}
						src={cardImageUrl}
						width={343}
						height={218}
						alt={displayName}
					/>
				</div>

				<div className={styles.details}>
					<div className={styles.detailsTop}>
						<div className={styles.descriptor}>
							{ratings?.ratingsCount && (
								<Text as='span' className={styles.rating}>
									<StarSvg
										className={styles.ratingStar}
										role='img'
										aria-hidden='true'
									/>
									<Text
										as='span'
										className={styles.averageRating}
										aria-hidden='true'
									>
										{ratings?.averageRating?.toPrecision(2)}
									</Text>
									<Text
										as='span'
										className={styles.ratingsCount}
										aria-hidden='true'
									>
										({truncateNumber(ratings?.ratingsCount)}
										)
									</Text>
								</Text>
							)}
							<Text
								as='h3'
								className={`${styles.header} ${styles.collectionName}`}
							>
								{displayName}
							</Text>
						</div>

						<div className={styles.bookings}>
							<div className={styles.bookingsImageContainer}>
								<div className={styles.bookingsProfileImg}>
									<Image
										src={firstUserImage}
										width={13}
										height={13}
										alt={displayName}
									/>
								</div>
								<div
									className={`${styles.bookingsProfileImg} ${styles.bookingsSecondRandomImage}`}
								>
									<Image
										src={secondUserImage}
										width={13}
										height={13}
										alt={displayName}
									/>
								</div>
							</div>
							<Text as='label' className={styles.bookingsLabel}>
								{lastMonthBookingCount?.visibleBookingsCount ??
									'10K'}
								+ bookings last month
							</Text>
						</div>

						<Text as='span' className={styles.collectionSubtext}>
							{subtext}
						</Text>
					</div>

					{priceLabel && (
						<Text as='span' className={styles.priceLink}>
							<Text as='span'>{priceLabel}</Text>
							<div
								className={
									isExperienceCardsVisible
										? styles.upArrow
										: 'down-arrow'
								}
							>
								<DownNoTailArrowSvg
									className={styles.priceLinkSvg}
								/>
							</div>
						</Text>
					)}
				</div>
			</div>

			<Conditional if={isCollectionCardVisible}>
				<ExperienceCards
					isExperienceCardsVisible={isExperienceCardsVisible}
					productCards={productCards}
					totalExperiences={totalProducts}
					handleSeeAllCtaClick={handleSeeAllExperiencesClick}
					cityCode={cityCode}
					lang={lang}
					collectionId={collectionId}
					trackExperienceCardsScrolled={trackExperienceCardsScrolled}
					trackExperienceListExpanded={trackExperienceListExpanded}
				/>
			</Conditional>
		</div>
	);
};

export default React.memo(VerticalCollectionCard);
