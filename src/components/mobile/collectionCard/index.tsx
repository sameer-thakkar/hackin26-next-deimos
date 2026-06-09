import { useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import type { NextRouter } from 'next/router';
import { useRouter } from 'next/router';
import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { StarRating } from '@headout/espeon/components/StarRating';
import type { TLanguages } from '@headout/espeon/constants/localisation';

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

import { useAppSelector } from 'Hooks/useAppSelector';
import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import {
	getCollectionCardById,
	getCollectionCardByIdV2,
	getCurrenciesMap,
	getCurrentLanguageCode,
} from 'Utils/stateUtils';
import { getHumanReadableStringFromSanitizedIdentifier } from 'Utils/stringUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { COLLECTION_CARD_RANK_FONTS } from 'Constants/constants';

type TCollectionCardViewProps = {
	collectionCardInfo: any;
	lang: string;
	id: any;
	currentCityCode: any;
	currenciesMap: any;
	router: NextRouter;
	collectionNamePrefix?: any;
	showPrice?: boolean;
	appendCityCode?: boolean;
	index?: number;
	parentIdentifier?: string;
	onCardClick?: () => void;
	showNewCollectionCard?: boolean;
	collectionUrl?: string;
	useV2CollectionFormat?: boolean;
};

const CollectionCardView = ({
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
	onCardClick,
	showNewCollectionCard = false,
	collectionUrl,
	router,
	useV2CollectionFormat = false,
}: TCollectionCardViewProps) => {
	const intl = useIntlAdapter();
	const cardRef = useRef<HTMLDivElement | null>(null);
	const { collectionUrlAsPath, subHeading, imageURL, cityCode } =
		useV2CollectionFormat
			? getCollectionCardDetailsV2({
					collectionDetails: collectionCardInfo,
					intl,
					lang,
					currentCityCode,
					appendCityCode,
					isSearch: false,
					currenciesMap,
			  })
			: getCollectionCardDetails({
					collectionDetails: collectionCardInfo,
					intl,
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
		// eslint-disable-next-line react-hooks/exhaustive-deps -- track on visibility only
	}, [isOnScreen]);

	const onClick = () => {
		router.push(collectionUrlAsPath);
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
		onCardClick?.();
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
				<ImageContainer className={'image-container'}>
					<Image
						src={imageURL}
						width={150}
						height={200}
						alt={displayName}
						layout={'responsive'}
						density={2.1}
					/>
					{showNewCollectionCard &&
						index !== undefined &&
						Boolean(index + 1) && (
							<StyledCollectionRankContainer>
								<Image
									src={COLLECTION_CARD_RANK_FONTS[index]}
									width={26}
									height={30}
									density={2.1}
									alt={'rank-' + (index + 1)}
								/>
							</StyledCollectionRankContainer>
						)}
				</ImageContainer>

				<Conditional if={collectionNamePrefix}>
					<CollectionIndex>
						<span>{collectionNamePrefix}</span>
					</CollectionIndex>
				</Conditional>
				<Conditional if={ratings?.count}>
					<StyledCollectionCardRating>
						<StarRating
							rating={ratings?.value?.toPrecision(2)}
							ratingCount={ratings?.count}
							size='small'
							multipleStars={false}
							lang={lang as TLanguages}
							ratingLabelText={intl.t('CMN_NEW')}
						/>
					</StyledCollectionCardRating>
				</Conditional>
				<CollectionName
					$marginTop={showNewCollectionCard ? '0.125rem' : '0.5rem'}
				>
					<Link
						prefetch={false}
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
	const collectionCardData = useAppSelector(state =>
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

type TCollectionCardWithDataProps = Omit<
	TCollectionCardViewProps,
	| 'collectionCardInfo'
	| 'lang'
	| 'currentCityCode'
	| 'currenciesMap'
	| 'router'
> & {
	id: any;
	lang?: string;
	useV2CollectionFormat?: boolean;
	collectionCardInfo?: TCollectionCardViewProps['collectionCardInfo'];
};

const CollectionCardWithData = ({
	lang: pageLang,
	id,
	collectionCardInfo: collectionCardInfoFromProps,
	useV2CollectionFormat = false,
	...rest
}: TCollectionCardWithDataProps) => {
	const router = useRouter();
	const currentCityCode = useZStore(getCurrentCityCode);
	const currenciesMap = useAppSelector(getCurrenciesMap);
	const storeLang = useAppSelector(getCurrentLanguageCode);
	const lang = useMemo(
		() =>
			String(
				(typeof pageLang === 'string' && pageLang.length > 0
					? pageLang
					: storeLang) || 'en',
			).toLowerCase(),
		[pageLang, storeLang],
	);
	const collectionCardInfoFromStore = useAppSelector(state =>
		useV2CollectionFormat
			? getCollectionCardByIdV2(state, id)
			: getCollectionCardById(state, id),
	);
	const collectionCardInfo =
		collectionCardInfoFromProps ?? collectionCardInfoFromStore;

	return (
		<CollectionCardView
			{...rest}
			id={id}
			useV2CollectionFormat={useV2CollectionFormat}
			collectionCardInfo={collectionCardInfo}
			currentCityCode={currentCityCode}
			currenciesMap={currenciesMap}
			lang={lang}
			router={router}
		/>
	);
};

export default CollectionCardWithData;
