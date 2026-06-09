import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { StarRating } from '@headout/espeon/components/StarRating';
import { getLanguage } from '@headout/espeon/constants/localisation';

/* Components, Assets */
import Image from 'Components/common/image';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import {
	StyledCollectionCardRating,
	StyledCollectionRankContainer,
} from 'Components/mobile/collectionCard/styles';

import { ChevronRight, ChevronRightCitiesPage } from 'Assets/svg/feedPage';

import { useAppSelector } from 'Hooks/useAppSelector';
import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { getCollectionUrlAsPath } from 'Utils/collectionsUtils';
import { formatPrice } from 'Utils/currencyUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrenciesMap } from 'Utils/stateUtils';
import { getHumanReadableStringFromSanitizedIdentifier } from 'Utils/stringUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { COLLECTION_CARD_RANK_FONTS } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import Conditional from './conditional';
import LinkCTA from './linkCTA';

const StyledCard = styled.div`
	display: flex;
	cursor: pointer;
	transition: transform 300ms cubic-bezier(0.7, 0, 0.3, 1);
	&:active,
	&:focus {
		transform: scale(0.98);
	}
	@media (max-width: 768px) {
		flex-direction: column;
	}
`;

const ImageContainer = styled.div<{ topAttrVariant: boolean }>`
	width: 11.25rem;
	max-height: 15rem;
	flex-shrink: 0;
	position: relative;

	img {
		width: 100%;
		height: 100%;
		object-fit: contain;
		border-radius: ${({ topAttrVariant }) =>
			topAttrVariant ? '0.5rem' : '0.25rem'};
	}

	@media (max-width: 768px) {
		width: 100%;
		overflow: hidden;
		border-radius: 0.25rem;

		img {
			width: 100%;
			min-width: 100%;
		}
	}
`;

const CollectionDetails = styled.div<{ topAttrVariant: boolean }>`
	margin-left: 1.5rem;

	.collection-subtext {
		display: -webkit-box;
		-webkit-line-clamp: 5;
		-webkit-box-orient: vertical;
		overflow: hidden;
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
	}

	@media (max-width: 768px) {
		margin: ${({ topAttrVariant }) => (topAttrVariant ? '0' : '1rem 0 0')};

		.collection-subtext {
			-webkit-line-clamp: 3;
			${({ topAttrVariant }) =>
				getFontDetailsByLabel(
					topAttrVariant
						? TYPE_LABELS.UI_LABEL_SMALL
						: TYPE_LABELS.PARAGRAPH_MEDIUM,
				)};
		}
	}

	a {
		display: inline-block;
	}
`;

const CollectionHeader = styled.h3<{ topAttrVariant: boolean }>`
	display: flex;
	align-items: center;
	margin-bottom: ${({ topAttrVariant }) =>
		topAttrVariant ? '0.25rem' : '0.5rem'};
	margin-top: ${({ topAttrVariant }) => (topAttrVariant ? '2px' : '0')};

	&.collection-name {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	}

	.collection-index {
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 50%;
		margin-right: 0.5rem;
		display: flex;
		justify-content: center;
		align-items: center;
		flex-shrink: 0;
		background: ${colors.GREY_DS.G2};
		color: ${colors.WHITE};
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)};
		line-height: 17px;
	}

	@media (max-width: 768px) {
		&.collection-name {
			color: ${({ topAttrVariant }) =>
				topAttrVariant ? colors.GREY_DS.G2 : 'inherit'};
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		}
	}
`;

const CollectionsLink = styled.div`
	margin-top: 1rem;
`;
const CollectionPriceLink = styled.span`
	cursor: pointer;
	margin-top: 10px;
	display: flex;
	align-items: center;
	color: ${colors.GREY_DS.G2};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
	svg {
		width: 0.75rem;
		height: 0.75rem;
		margin-left: 0.25rem;
		margin-top: 2px;
	}

	&:hover {
		span {
			text-decoration: underline;
		}
	}
`;

const MustDoThingsCollectionCard = ({
	collectionInfo,
	index,
	lang,
	parentIdentifier,
	sectionDataPayload = {},
	variant = 'default',
}: {
	collectionInfo: any;
	index: number;
	lang: string;
	parentIdentifier?: string;
	sectionDataPayload?: Record<string, any>;
	variant: 'default' | 'top-attraction';
}) => {
	const cardRef = useRef<HTMLDivElement | null>(null);
	const router = useRouter();
	const intl = useIntlAdapter();
	const isOnScreen = useOnScreen({
		ref: cardRef,
		options: {
			threshold: 1,
		},
	});
	const isDesktop = PlatformUtils.isDesktop();
	const {
		cardImageUrl,
		heroImageUrl,
		displayName,
		subtext,
		urlSlugs,
		id,
		cityCode,
		name,
		ratingsInfo: ratings,
		startingPrice,
	} = collectionInfo;
	const collectionUrlAsPath = getCollectionUrlAsPath({
		urlSlugs,
		lang,
	});
	const imageUrl = isDesktop ? cardImageUrl : heroImageUrl || cardImageUrl;

	useEffect(() => {
		if (isOnScreen) {
			trackCollectionCardViewed();
		}
	}, [isOnScreen]);

	const handleClick = (e: any) => {
		e.preventDefault();
		e.stopPropagation();
		trackCollectionCardClicked();
		router.push(collectionUrlAsPath);
	};

	const trackCollectionCardClicked = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.COLLECTION_CARD_CLICKED,
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]: name,
			[ANALYTICS_PROPERTIES.CITY]: cityCode,
			[ANALYTICS_PROPERTIES.CARD_TYPE]: 'SEO Card',
			...(index !== undefined && {
				[ANALYTICS_PROPERTIES.RANKING]: index,
			}),
			...(parentIdentifier
				? {
						[ANALYTICS_PROPERTIES.SECTION]:
							getHumanReadableStringFromSanitizedIdentifier(
								parentIdentifier,
							),
				  }
				: {}),
			...sectionDataPayload,
		});
	};

	const trackCollectionCardViewed = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.COLLECTION_CARD_VIEWED,
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]: name,
			[ANALYTICS_PROPERTIES.CITY]: cityCode,
			[ANALYTICS_PROPERTIES.CARD_TYPE]: 'SEO Card',
			...(index !== undefined
				? {
						[ANALYTICS_PROPERTIES.RANKING]: index,
				  }
				: {}),
			...(parentIdentifier
				? {
						[ANALYTICS_PROPERTIES.SECTION]:
							getHumanReadableStringFromSanitizedIdentifier(
								parentIdentifier,
							),
				  }
				: {}),
			...sectionDataPayload,
		});
	};

	const topAttrVariant = variant === 'top-attraction';

	const currenciesMap = useAppSelector(state => getCurrenciesMap(state));
	let collectionStartingPrice = '';
	if (startingPrice) {
		const { listingPrice, currency } = startingPrice;
		const currencyObj = currenciesMap?.[currency];
		collectionStartingPrice = formatPrice(listingPrice, currencyObj);
	}

	const priceLabel = `${intl.t('FROM')} ${collectionStartingPrice}`;

	return (
		<StyledCard onClick={handleClick} ref={cardRef}>
			<ImageContainer topAttrVariant={topAttrVariant}>
				<Conditional if={topAttrVariant && index + 1}>
					<StyledCollectionRankContainer>
						<Image
							src={COLLECTION_CARD_RANK_FONTS[index]}
							width={26}
							height={30}
							density={2.1}
							alt={'rank-' + (index + 1)}
						/>
					</StyledCollectionRankContainer>
				</Conditional>
				<Image
					src={imageUrl}
					width={isDesktop ? 180 : 343}
					height={isDesktop ? 240 : 218}
					density={2.1}
					alt={displayName}
				/>
			</ImageContainer>
			<CollectionDetails topAttrVariant={topAttrVariant}>
				<Conditional if={topAttrVariant && ratings?.ratingsCount}>
					<StyledCollectionCardRating>
						<StarRating
							rating={ratings.averageRating}
							ratingCount={ratings.ratingsCount}
							size={isDesktop ? 'medium' : 'regular'}
							multipleStars={false}
							lang={getLanguage(lang)}
							showNewLabel={false}
							ratingLabelText=''
						/>
					</StyledCollectionCardRating>
				</Conditional>
				<Link
					prefetch={false}
					href={collectionUrlAsPath}
					aria-label={displayName}
				>
					<CollectionHeader
						onClick={handleClick}
						className='collection-name'
						topAttrVariant={topAttrVariant}
					>
						<Conditional if={!topAttrVariant}>
							<LSpan className='collection-index'>{index}</LSpan>
						</Conditional>
						{displayName}
					</CollectionHeader>
				</Link>
				<LSpan className='collection-subtext'>{subtext}</LSpan>
				<Conditional if={!topAttrVariant}>
					<CollectionsLink>
						<LinkCTA
							linkType='candy'
							as='link'
							href={collectionUrlAsPath}
							text={intl.t('SEE_TICKETS')}
							heavy
							underline={false}
							size='regular'
							trailingIcon={
								<ChevronRightCitiesPage
									strokeColor={colors.CANDY_PINK}
									height={12}
									width={12}
								/>
							}
						/>
					</CollectionsLink>
				</Conditional>
				<Conditional if={topAttrVariant && priceLabel}>
					<CollectionPriceLink>
						<LSpan>{priceLabel}</LSpan>
						<ChevronRight />
					</CollectionPriceLink>
				</Conditional>
			</CollectionDetails>
		</StyledCard>
	);
};

export default MustDoThingsCollectionCard;
