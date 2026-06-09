import { useMemo } from 'react';
import Link from 'next/link';
import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import {
	CollectionCardContainer,
	CollectionContainerWrapper,
	CollectionIndex,
	CollectionName,
	CollectionPrice,
	ImageContainer,
} from 'Components/desktop/collectionCard/styles';
import {
	getCollectionCardDetails,
	getCollectionCardDetailsV2,
} from 'Components/desktop/collectionCard/utils';

import { useAppSelector } from 'Hooks/useAppSelector';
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

type TCollectionCardViewProps = {
	collectionCardInfo: any;
	lang: string;
	id: any;
	currentCityCode: any;
	currenciesMap: any;
	collectionNamePrefix?: any;
	showPrice?: boolean;
	isSearch?: boolean;
	onCardClick?: () => void;
	appendCityCode?: boolean;
	index?: number;
	parentIdentifier?: string;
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
	isSearch = false,
	onCardClick,
	appendCityCode = true,
	index,
	parentIdentifier,
	useV2CollectionFormat = false,
}: TCollectionCardViewProps) => {
	const intl = useIntlAdapter();
	const { collectionUrlAsPath, subHeading, imageURL } = (
		useV2CollectionFormat
			? getCollectionCardDetailsV2
			: getCollectionCardDetails
	)({
		collectionDetails: collectionCardInfo,
		intl,
		lang,
		currentCityCode,
		appendCityCode,
		isSearch,
		currenciesMap,
	});

	const { name, displayName } = collectionCardInfo;

	if (!collectionUrlAsPath) return null;

	const onClick = () => {
		window.open(collectionUrlAsPath, '_blank');
		trackEvent({
			eventName: ANALYTICS_EVENTS.COLLECTION_CARD_CLICKED,
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]: name,
			[ANALYTICS_PROPERTIES.CARD_TYPE]: 'Standard Card',
			...(index !== undefined && {
				[ANALYTICS_PROPERTIES.RANKING]: index + 1,
			}),
			...(parentIdentifier
				? {
						[ANALYTICS_PROPERTIES.SECTION]:
							getHumanReadableStringFromSanitizedIdentifier(
								parentIdentifier,
							),
				  }
				: {}),
		});
		onCardClick?.();
	};
	return (
		<CollectionContainerWrapper
			onClick={onClick}
			className={'collection-card'}
			data-qa-marker='qaid-collection-card'
		>
			<CollectionCardContainer>
				<ImageContainer>
					<Image
						src={imageURL}
						width={180}
						height={240}
						alt={displayName}
						priority={false}
						density={2.1}
					/>
				</ImageContainer>

				<Conditional if={collectionNamePrefix}>
					<CollectionIndex>
						<span>{collectionNamePrefix}</span>
					</CollectionIndex>
				</Conditional>
				<CollectionName>
					<Link
						prefetch={false}
						href={collectionUrlAsPath}
						aria-label={displayName}
						target='_blank'
						onClick={e => e.preventDefault()}
						className='collection-name'
					>
						{displayName}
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

type TCollectionCardDataProps = Omit<
	TCollectionCardViewProps,
	'collectionCardInfo' | 'lang' | 'currentCityCode' | 'currenciesMap'
> & {
	id: any;
	lang?: string;
	useV2CollectionFormat?: boolean;
};

const CollectionCard = ({
	lang: pageLang,
	id,
	useV2CollectionFormat = false,
	...rest
}: TCollectionCardDataProps) => {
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
	const collectionCardInfo = useAppSelector(state =>
		useV2CollectionFormat
			? getCollectionCardByIdV2(state, id)
			: getCollectionCardById(state, id),
	);

	return (
		<CollectionCardView
			{...rest}
			id={id}
			useV2CollectionFormat={useV2CollectionFormat}
			collectionCardInfo={collectionCardInfo}
			currentCityCode={currentCityCode}
			currenciesMap={currenciesMap}
			lang={lang}
		/>
	);
};

export default CollectionCard;

type TSearchCollectionCardProps = Omit<
	TCollectionCardViewProps,
	'lang' | 'currentCityCode' | 'currenciesMap'
> & {
	lang?: string;
};

const SearchCollectionCard = ({
	lang: pageLang,
	...rest
}: TSearchCollectionCardProps) => {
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

	return (
		<CollectionCardView
			{...rest}
			currentCityCode={currentCityCode}
			currenciesMap={currenciesMap}
			lang={lang}
		/>
	);
};

export { SearchCollectionCard };
