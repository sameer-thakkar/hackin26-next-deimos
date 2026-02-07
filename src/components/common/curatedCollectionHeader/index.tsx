import React from 'react';
import { useSelector } from 'react-redux';

import { Text } from '@headout/eevee';

import { ImageWrapper } from 'Containers/common/hohoExperiencePage/AttractionsCarousel/attractionCard/styles';

import Conditional from 'Components/common/conditional';
import ButtonCard from 'Components/common/curatedCollectionHeader/components/buttonCard';
import { curatedCollectionHeaderRecipe } from 'Components/common/curatedCollectionHeader/styles';
import type { TCuratedCollectionHeaderProps } from 'Components/common/curatedCollectionHeader/types';
import Image from 'Components/common/image';
import LinkCTA from 'Components/common/linkCTA';
import RenderOneOf from 'Components/common/renderOneOf';
import Video from 'Components/common/video';

import BookOverview from 'Assets/svg/BookOverview';
import { Crown } from 'Assets/svg/Crown';
import { ChevronRightSvgNew } from 'Assets/svg/feedPage';
import HeartBlimp from 'Assets/svg/HeartBlimp';
import StarLaurel from 'Assets/svg/StarLaurel';

import { trackEvent } from 'Utils/analytics';
import { getCityUrl } from 'Utils/cityUtils';
import { truncateNumber } from 'Utils/gen';
import { getCity, getDeviceType, getGuestCount } from 'Utils/stateUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	PLATFORM_NAME,
} from 'Constants/analytics';
import {
	CURATED_HEADER_COLLECTION_IDS,
	DEVICE_TYPE,
	FALLBACK_GUEST_COUNT,
	PAGE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const TOP_RANKING_COUNT = 10;
const DYNAMIC_HEADER_TEXT_LENGTH = 24;
const MEDIA_WIDTH = 526;
const MEDIA_HEIGHT = 263;
const DESCRIPTION_LIMIT = 146;

const CuratedCollectionHeader = ({
	id,
	poiCount,
	displayName,
	subtext,
	image,
	video,
	ratingsInfo,
	cityCode,
	hasOverview,
	hasReviews = false,
	hideCityRanking = false,
	hideButtonCards = false,
	isCityPage = false,
	collectionRanking,
	onOverviewClick,
	onReviewsClick,
	onReadMoreClick,
}: TCuratedCollectionHeaderProps) => {
	const { deviceType, cityInfo, guestCount } = useSelector(state => ({
		deviceType: getDeviceType(state),
		cityInfo: getCity(state, cityCode),
		guestCount: getGuestCount(state),
	}));
	const isMobile = deviceType === DEVICE_TYPE.MOBILE;
	const { displayName: cityDisplayName } = cityInfo || {};
	const { rank = 0, totalCount = 0 } = collectionRanking || {};

	const isCurated = CURATED_HEADER_COLLECTION_IDS.includes(id);
	const cityHref = getCityUrl({ city: cityInfo });

	const totalServed =
		guestCount === FALLBACK_GUEST_COUNT
			? FALLBACK_GUEST_COUNT
			: Math.floor(guestCount / 1e6); // Rounds number to nearest million; 32,000,000 -> 32

	const trackBannerCardClicked = (cardType: 'Overview' | 'Ratings') => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.COLLECTION_PAGE.BANNER_CARD_CLICKED,
			[ANALYTICS_PROPERTIES.CARD_TYPE]: cardType,
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]: displayName,
			[ANALYTICS_PROPERTIES.CITY]: cityDisplayName,
			[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.COLLECTION,
			[ANALYTICS_PROPERTIES.RANKING]: collectionRanking?.rank,
			[ANALYTICS_PROPERTIES.PLATFORM_NAME]: isMobile
				? PLATFORM_NAME.MOBILE
				: PLATFORM_NAME.DESKTOP,
		});
	};

	const trackRankedInCityClicked = () => {
		trackEvent({
			eventName: 'Ranked In City Clicked',
			'Ranked In City': collectionRanking?.rank,
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]: displayName,
			[ANALYTICS_PROPERTIES.CITY]: cityDisplayName,
		});
	};

	const collectionHeaderText = isCurated
		? strings.formatString(
				strings.COLLECTIONS_PAGE.HEADER.EXPERIENCE_ONLY_THE_BEST,
				displayName,
		  )
		: displayName;

	const collectionDescription = isCurated
		? strings.formatString(
				strings.COLLECTIONS_PAGE.HEADER.DESCRIPTION,
				poiCount,
		  )
		: subtext;

	const hasReadMore =
		isMobile && collectionDescription?.length > DESCRIPTION_LIMIT;

	const styles = curatedCollectionHeaderRecipe({
		isRegularHeader:
			collectionHeaderText.length > DYNAMIC_HEADER_TEXT_LENGTH,
		isMobile,
		hasReadMore,
		isCityPage,
	});

	const hasRanking = Boolean(
		collectionRanking?.totalCount &&
			collectionRanking?.rank &&
			collectionRanking.totalCount > TOP_RANKING_COUNT &&
			collectionRanking.rank <= TOP_RANKING_COUNT,
	);

	return (
		<div
			className={styles.root}
			data-qa-marker='qaid-collection-header-root'
		>
			<div className={styles.content}>
				<div className={styles.details}>
					<div className={styles.textContent}>
						<Conditional if={!hideCityRanking}>
							<a
								href={cityHref}
								className={styles.ranking}
								aria-label={strings.formatString(
									strings.THINGS_TO_DO_IN_CITY,
									cityDisplayName,
								)}
								onClick={
									rank ? trackRankedInCityClicked : undefined
								}
								target={isMobile ? '_self' : '_blank'}
								data-qa-marker='qaid-collection-header-ranking-link'
								rel='noreferrer'
							>
								<Crown />
								<Text as='span' className={styles.rankingText}>
									<RenderOneOf
										positionalConditions={[
											hasRanking,
											!hasRanking,
										]}
									>
										{strings.formatString(
											strings.COLLECTIONS_PAGE.HEADER
												.OUT_OF,
											rank,
											totalCount,
											cityDisplayName,
										)}
										{strings.formatString(
											strings.TOP_ATTRACTION.CITY,
											cityDisplayName,
										)}
									</RenderOneOf>
								</Text>
							</a>
						</Conditional>

						<Text as='h1' className={styles.header}>
							{collectionHeaderText}
						</Text>

						<Text as='p' className={styles.subtext}>
							{collectionDescription}
						</Text>
						<Conditional if={hasReadMore}>
							<LinkCTA
								as='button'
								className={styles.readMore}
								text={strings.READ_MORE}
								onClick={onReadMoreClick}
								trailingIcon={
									<ChevronRightSvgNew
										height={12}
										width={12}
									/>
								}
								underline={false}
								heavy={true}
								size='small'
							/>
						</Conditional>
					</div>

					<Conditional if={!hideButtonCards}>
						<div className={styles.buttonCards}>
							<RenderOneOf
								positionalConditions={[hasReviews, !hasReviews]}
							>
								<ButtonCard
									label={strings.formatString(
										strings.COLLECTIONS_PAGE.HEADER
											.RATINGS_LABEL,
										truncateNumber(
											ratingsInfo?.ratingsCount,
										),
									)}
									subtext={
										strings.COLLECTIONS_PAGE.HEADER
											.RATINGS_DESCRIPTION
									}
									showDivider={true}
									isClickable={hasReviews}
									onClick={() => {
										trackBannerCardClicked('Ratings');
										onReviewsClick?.();
									}}
									dataQAMarker={`qaid-collection-header-ratings-button-card`}
								>
									<div className={styles.starRating}>
										<StarLaurel height={20} width={44} />
										<Text
											as='span'
											className={styles.starRatingText}
										>
											{ratingsInfo?.averageRating}/5
										</Text>
									</div>
								</ButtonCard>

								<ButtonCard
									label={strings.formatString(
										strings.DAY_TRIPS.JUMP_LINK_ITEMS
											.TESTIMONIALS.TITLE,
										totalServed,
									)}
									subtext={
										strings.DAY_TRIPS.JUMP_LINK_ITEMS
											.TESTIMONIALS
											.SUBTITLE_WITHOUT_REVIEWS
									}
									dataQAMarker={`qaid-collection-header-testimonials-button-card`}
									isClickable={false}
								>
									<HeartBlimp height={36} width={36} />
								</ButtonCard>
							</RenderOneOf>

							<Conditional if={hasOverview}>
								<ButtonCard
									label={
										strings.COLLECTIONS_PAGE.HEADER
											.OVERVIEW_LABEL
									}
									subtext={strings.formatString(
										strings.COLLECTIONS_PAGE.HEADER
											.OVERVIEW_DESCRIPTION,
										displayName,
									)}
									onClick={() => {
										trackBannerCardClicked('Overview');
										onOverviewClick?.();
									}}
									dataQAMarker={`qaid-collection-header-overview-button-card`}
								>
									<BookOverview height={36} width={36} />
								</ButtonCard>
							</Conditional>
						</div>
					</Conditional>
				</div>

				<Conditional if={!isMobile && (video || image)}>
					<div
						className={styles.media}
						data-qa-marker='qaid-collection-header-media'
					>
						<ImageWrapper>
							{video ? (
								<Video
									url={video}
									fallbackImage={{
										url: image,
										altText: displayName,
									}}
									width={MEDIA_WIDTH}
									height={MEDIA_HEIGHT}
									isBanner={true}
									eventTracking={true}
									responsive={true}
									aria={{
										label: displayName,
									}}
								/>
							) : (
								<Image
									alt={displayName}
									src={image!}
									layout={'responsive'}
									width={MEDIA_WIDTH}
									height={MEDIA_HEIGHT}
									density={2.1}
									priority
								/>
							)}
						</ImageWrapper>
					</div>
				</Conditional>
			</div>
		</div>
	);
};

export default CuratedCollectionHeader;
