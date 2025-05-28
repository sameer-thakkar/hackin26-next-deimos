import { useEffect, useRef } from 'react';
import { connect, useSelector } from 'react-redux';
import Link from 'next/link';
import { withRouter } from 'next/router';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import {
	getCollectionCardDetails,
	getCollectionCardDetailsV2,
} from 'Components/desktop/collectionCard/utils';
import {
	CollectionCardContainer,
	CollectionContainerWrapper,
	CollectionIndex,
	CollectionName,
	CollectionPrice,
	ImageContainer,
	StyledCollectionCardRating,
	StyledCollectionRankContainer,
} from 'Components/mobile/collectionCard/styles';

import { StarSvg } from 'Assets/svg/feedPage';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { getCollectionPageUrl } from 'Utils/collectionsUtils';
import { getLocalizedCount } from 'Utils/localizationUtils';
import {
	getCollectionCardById,
	getCollectionCardByIdV2,
	getCurrenciesMap,
	getCurrentCityCode,
} from 'Utils/stateUtils';
import { getHumanReadableStringFromSanitizedIdentifier } from 'Utils/stringUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { COLLECTION_CARD_RANK_FONTS } from 'Constants/constants';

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
	router,
	useV2CollectionFormat = false,
}: any) => {
	const cardRef = useRef<HTMLDivElement | null>(null);
	const { collectionUrlAsPath, subHeading, imageURL, cityCode } =
		useV2CollectionFormat
			? getCollectionCardDetailsV2({
					collectionDetails: collectionCardInfo,
					lang,
					currentCityCode,
					appendCityCode,
					isSearch: false,
					currenciesMap,
			  })
			: getCollectionCardDetails({
					collectionDetails: collectionCardInfo,
					lang,
					currentCityCode,
					appendCityCode,
					isSearch: false,
					currenciesMap,
			  });
	const { name, displayName, ratings } = collectionCardInfo;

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
		router.push(getCollectionPageUrl(id));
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

	if (!(collectionUrl || collectionUrlAsPath)) return null;

	return (
		<CollectionContainerWrapper
			className={'collection-card'}
			onClick={onClick}
			ref={cardRef}
			data-qa-marker='qaid-collection-card'
		>
			<CollectionCardContainer>
				<ImageContainer
					className={'image-container'}
					$showNewCollectionCard={showNewCollectionCard}
				>
					<Image
						src={imageURL}
						width={150}
						height={200}
						alt={displayName}
						layout={'responsive'}
						density={2.1}
					/>
					<Conditional if={showNewCollectionCard && index + 1}>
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
						<LSpan className={'average-rating'} aria-hidden='true'>
							{ratings?.value?.toPrecision(2)}
						</LSpan>
						<LSpan className={'ratings-count'} aria-hidden='true'>
							({getLocalizedCount(ratings?.count, lang)})
						</LSpan>
					</StyledCollectionCardRating>
				</Conditional>
				<CollectionName
					$marginTop={showNewCollectionCard ? '0.125rem' : '0.5rem'}
				>
					<Link
						href={collectionUrlAsPath}
						key={id}
						aria-label={displayName}
					>
						<LSpan
							className='collection-name'
							onClick={e => e.stopPropagation()}
						>
							{displayName}
						</LSpan>
					</Link>
				</CollectionName>

				<Conditional if={showPrice}>
					<CollectionPrice>
						<LSpan className='collection-price'>{subHeading}</LSpan>
					</CollectionPrice>
				</Conditional>
			</CollectionCardContainer>
		</CollectionContainerWrapper>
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
		useV2CollectionFormat,
	} = ownProps;
	return {
		collectionCardInfo: useV2CollectionFormat
			? getCollectionCardByIdV2(state, id)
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
