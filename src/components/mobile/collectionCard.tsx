import React, { useEffect, useRef } from 'react';
import { connect, useSelector } from 'react-redux';
import Link from 'next/link';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { StarSvg } from 'Assets/svg/feedPage';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { getCollectionUrlAsPath } from 'Utils/collectionsUtils';
import { formatPrice, truncateNumber } from 'Utils/gen';
import {
	getCollectionCardById,
	getCollectionCardByIdV2,
	getCurrenciesMap,
	getCurrentCityCode,
} from 'Utils/stateUtils';
import { getHumanReadableStringFromSanitizedIdentifier } from 'Utils/stringUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	COLLECTION_CARD_RANK_FONTS,
	GLOBAL_CITY_CODE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const CollectionContainerWrapper = styled.div`
	display: flex;
	margin: 0.75rem 0.5rem;
	position: relative;

	&.collection-card {
		font-size: 10px;
		line-height: 0.625rem;
	}
`;
const CollectionCardContainer = styled.div`
	display: flex;
	flex-direction: column;
`;

const ImageContainer = styled.div<{ $showNewCollectionCard?: boolean }>`
	width: 9.75rem;
	height: 13rem;
	border-radius: ${({ $showNewCollectionCard }) =>
		$showNewCollectionCard ? '0.5rem' : '0.25rem'};
	position: relative;
	& > img {
		width: 100%;
		height: 100%;
		object-fit: contain;
		border-radius: ${({ $showNewCollectionCard }) =>
			$showNewCollectionCard ? '0.5rem' : '0.25rem'};
	}
`;

const CollectionIndex = styled.div`
	position: absolute;
	top: 0.5rem;
	left: 0.5rem;
	width: 1.5rem;
	height: 1.5rem;
	color: ${colors.GREY_DS.G2};
	background: ${colors.GREY_DS.G8};
	border: 1px solid ${colors.GREY_DS.G5};
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
`;

const CollectionName = styled.div<{
	$marginTop?: string;
}>`
	margin-top: ${({ $marginTop }) => $marginTop ?? '0.5rem'};
	width: 9.75rem;

	.collection-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		overflow: hidden;
	}
`;

const CollectionPrice = styled.div`
	margin: 0.25rem 0;

	.collection-price {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
`;

export const StyledCollectionCardRating = styled.span`
	display: flex;
	align-items: center;
	margin-top: 0.5rem;

	.rating-star {
		margin-top: 0.0625rem;
	}

	.average-rating {
		color: ${colors.CANDY_1};
		margin: 0 0.25rem 0 0.125rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
	}

	.ratings-count {
		color: ${colors.GREY_DS.G3};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}
`;
const StyledCollectionRankContainer = styled.span`
	position: absolute;
	bottom: -2px;
	left: -4px;
	img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
`;
const CollectionCard = ({
	collectionCardInfo,
	lang,
	id,
	currentCityCode,
	currenciesMap,
	collectionNamePrefix,
	showPrice = true,
	appendCityCode = true,
	index,
	parentIdentifier,
	showNewCollectionCard = false,
	collectionUrl,
}: any) => {
	const cardRef = useRef<HTMLAnchorElement | null>(null);
	const {
		displayName,
		cardImageUrl,
		startingPrice,
		urlSlugs,
		cityCode,
		heroImageUrl,
		heroMedia,
		cardMedia,
		name,
		cityDisplayName,
		ratings,
	} = collectionCardInfo;

	const isGlobalCity =
		currentCityCode === null || currentCityCode === GLOBAL_CITY_CODE;
	const cityCodeParam =
		appendCityCode && !isGlobalCity && currentCityCode !== cityCode
			? currentCityCode
			: '';
	const collectionUrlAsPath =
		collectionUrl ||
		getCollectionUrlAsPath({
			urlSlugs,
			lang,
			city: cityCodeParam,
		});
	let collectionStartingPrice;
	if (startingPrice) {
		const { listingPrice, currency } = startingPrice;
		const currencyObj = currenciesMap?.[currency];
		collectionStartingPrice = formatPrice(listingPrice, currencyObj);
	}
	const subHeading =
		currentCityCode &&
		currentCityCode !== GLOBAL_CITY_CODE &&
		collectionStartingPrice
			? `${strings.FROM} ${collectionStartingPrice}`
			: cityDisplayName;
	const isOnScreen = useOnScreen({
		ref: cardRef,
		options: {
			threshold: 1,
		},
	});

	useEffect(() => {
		if (isOnScreen) {
			trackCollectionCardViewed();
		}
	}, [isOnScreen]);

	const onClick = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.COLLECTION_CARD_CLICKED,
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]: name,
			[ANALYTICS_PROPERTIES.CITY]: cityCode,
			[ANALYTICS_PROPERTIES.CARD_TYPE]: 'Standard Card',
			...(parentIdentifier
				? {
						[ANALYTICS_PROPERTIES.SECTION]:
							getHumanReadableStringFromSanitizedIdentifier(
								parentIdentifier,
							),
				  }
				: {}),
			...(index !== undefined && {
				[ANALYTICS_PROPERTIES.RANKING]: index + 1,
			}),
		});
	};

	const trackCollectionCardViewed = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.COLLECTION_CARD_VIEWED,
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]: name,
			[ANALYTICS_PROPERTIES.CITY]: cityCode,
			...(parentIdentifier
				? {
						[ANALYTICS_PROPERTIES.SECTION]:
							getHumanReadableStringFromSanitizedIdentifier(
								parentIdentifier,
							),
				  }
				: {}),
			[ANALYTICS_PROPERTIES.CARD_TYPE]: 'Standard Card',
			...(index !== undefined && {
				[ANALYTICS_PROPERTIES.RANKING]: index + 1,
			}),
		});
	};

	if (!(urlSlugs || collectionUrl)) return null;

	return (
		<Link href={collectionUrlAsPath} key={id} passHref legacyBehavior>
			<CollectionContainerWrapper
				className={'collection-card'}
				as={'a'}
				onClick={onClick}
				ref={cardRef}
			>
				<CollectionCardContainer>
					<ImageContainer
						className={'image-container'}
						$showNewCollectionCard={showNewCollectionCard}
					>
						<Image
							src={
								cardImageUrl ||
								cardMedia?.url ||
								heroImageUrl ||
								heroMedia?.url
							}
							width={150}
							height={200}
							alt={displayName}
							layout={'responsive'}
						/>
						<Conditional if={showNewCollectionCard && index + 1}>
							<StyledCollectionRankContainer>
								<Image
									src={COLLECTION_CARD_RANK_FONTS[index]}
									width={26}
									height={30}
									alt={'rank-' + (index + 1)}
								/>
							</StyledCollectionRankContainer>
						</Conditional>
					</ImageContainer>

					<Conditional if={collectionNamePrefix}>
						<CollectionIndex>
							<span>{collectionNamePrefix}</span>
						</CollectionIndex>
					</Conditional>
					<Conditional if={ratings?.count}>
						<StyledCollectionCardRating>
							<StarSvg
								className={'rating-star'}
								role='img'
								aria-hidden='true'
							/>
							<LSpan
								className={'average-rating'}
								aria-hidden='true'
							>
								{ratings?.value?.toPrecision(2)}
							</LSpan>
							<LSpan
								className={'ratings-count'}
								aria-hidden='true'
							>
								({truncateNumber(ratings?.count)})
							</LSpan>
						</StyledCollectionCardRating>
					</Conditional>
					<CollectionName
						$marginTop={
							showNewCollectionCard ? '0.125rem' : '0.5rem'
						}
					>
						<LSpan className='collection-name'>{displayName}</LSpan>
					</CollectionName>

					<Conditional if={showPrice}>
						<CollectionPrice>
							<LSpan className='collection-price'>
								{subHeading}
							</LSpan>
						</CollectionPrice>
					</Conditional>
				</CollectionCardContainer>
			</CollectionContainerWrapper>
		</Link>
	);
};

export const CollectionCardV2 = ({
	id,
	index,
	parentIdentifier,
}: {
	id: number;
	index: number;
	parentIdentifier?: string;
}) => {
	const collectionCardData = useSelector(state =>
		getCollectionCardByIdV2(state, id),
	);
	const {
		id: collectionId,
		displayName,
		primaryCity,
		medias,
		listingPrice,
		ratings,
		urlSlug,
	} = collectionCardData;
	const cardImageUrl = medias[0]?.url;
	const collectionCardInfo = {
		displayName,
		cardImageUrl,
		startingPrice: {
			listingPrice: listingPrice.listingPrice,
			currency: listingPrice.currency,
		},
		cityCode: primaryCity?.code ?? '',
		name: displayName,
		cityDisplayName: primaryCity?.displayName ?? '',
		ratings,
		id: collectionId,
	};

	return (
		<CollectionCardWithData
			collectionCardInfo={collectionCardInfo}
			collectionUrl={urlSlug}
			id={id}
			showPrice={true}
			index={index}
			parentIdentifier={parentIdentifier}
			showNewCollectionCard={true}
		/>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const {
		id,
		router: {
			query: { lang = 'en' },
		},
		showNewCollectionCard,
		collectionCardInfo,
	} = ownProps;
	return {
		collectionCardInfo: showNewCollectionCard
			? collectionCardInfo
			: getCollectionCardById(state, id),
		currentCityCode: getCurrentCityCode(state),
		currenciesMap: getCurrenciesMap(state),
		lang,
	};
};
const CollectionCardWithData = withRouter(
	connect(mapStateToProps)(CollectionCard),
);
export default CollectionCardWithData;
