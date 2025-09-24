import { useRef } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import classNames from 'classnames';

import DummyProductCard from 'Components/common/dummyProductCard';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import ProductCardComponent from 'Components/common/productCardComponent';

import { ChevronRightSvg } from 'Assets/svg/feedPage/ChevronRightSvg';

import { trackEvent } from 'Utils/analytics';
import { getURLSlugForEntity } from 'Utils/productUtils';
import { getHumanReadableStringFromSanitizedIdentifier } from 'Utils/stringUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

const ProductCardComponentV2 = dynamic(() =>
	import('Components/common/productCardComponent').then(
		module => module.ProductCardComponentV2,
	),
);

type Props = {
	productIds?: any[];
	productDataList?: any[];
	showViewAllLink?: boolean;
	lang?: string;
	showMoreText?: string;
	showMoreLink?: string;
	className?: string;
	showCityName?: boolean;
	horizontal?: boolean;
	fullWidthCards?: boolean;
	showAsVerticalList?: boolean;
	parentIdentifier?: string;
	hasPriorityImage?: boolean;
	sectionDataPayload?: Record<string, any>;
	productCardClassname?: string;
	showUpdatedProductCard?: boolean;
	showDescriptors?: boolean;
	transformProductCard?: (
		productCard: Record<string, any>,
	) => Record<string, any>;
	showBooster?: boolean;
	productGridWrapperClassName?: string;
};
const RevampedProductCardGrid = ({
	productIds = [],
	productDataList = [],
	showMoreLink,
	className,
	showMoreText,
	showAsVerticalList,
	fullWidthCards,
	showViewAllLink = true,
	lang,
	parentIdentifier = 'revamped-product-card-grid',
	hasPriorityImage = false,
	sectionDataPayload,
	productCardClassname = '',
	productGridWrapperClassName = '',
	showUpdatedProductCard = false,
	transformProductCard,
	showDescriptors = true,
	showBooster = true,
}: Props) => {
	const productListRef = useRef<HTMLDivElement>(null);
	let productCardComps = [];

	const trackViewExperienceCard = ({
		id,
		cardIndex,
		cardData,
	}: {
		id: string | number;
		cardIndex: number;
		cardData: any;
	}) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_CARD_VIEWED,
			[ANALYTICS_PROPERTIES.TGID]: id,
			[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: cardData.name,
			[ANALYTICS_PROPERTIES.SECTION]:
				getHumanReadableStringFromSanitizedIdentifier(parentIdentifier),
			[ANALYTICS_PROPERTIES.RANKING]: cardIndex + 1,
			[ANALYTICS_PROPERTIES.CITY]: cardData.cityCode,
			...(cardData.primaryCollection?.id
				? {
						[ANALYTICS_PROPERTIES.COLLECTION_ID]:
							cardData.primaryCollection.id,
				  }
				: {}),
			...(cardData.primaryCategory?.id
				? {
						[ANALYTICS_PROPERTIES.CATEGORY_ID]:
							cardData.primaryCategory.id,
				  }
				: {}),
		});
	};
	const productCardClassList = classNames({
		'product-card-on-visible': true,
		'full-width-mobile-card': fullWidthCards,
		...(productCardClassname && {
			[productCardClassname]: true,
		}),
	});
	if (productDataList.length) {
		productCardComps = productDataList.map((productData, index) => {
			const { productId } = productData;
			const productURL = getURLSlugForEntity({
				product: productData,
				paramLang: lang,
				relative: true,
			});
			return (
				<ProductCardComponent
					id={productId}
					key={productId}
					cardIndex={index}
					fullWidthCards={fullWidthCards}
					cardData={{ ...productData, productURL }}
					isCardInCarousel
					className={productCardClassList}
					showUpdatedProductCard={showUpdatedProductCard}
					parentIdentifier={parentIdentifier}
					priority={hasPriorityImage ? index === 0 : false}
					sectionDataPayload={sectionDataPayload}
					onCardVisible={trackViewExperienceCard}
				/>
			);
		});
	} else if (showUpdatedProductCard) {
		productCardComps = productIds
			.map(productId => ({
				id: productId,
			}))
			.map((props, index) => (
				<ProductCardComponentV2
					key={props.id}
					fullWidthCards={fullWidthCards}
					isCardInCarousel
					cardIndex={index}
					className={
						productCardClassname +
						' ' +
						classNames({
							'product-card-on-visible': true,
							'full-width-mobile-card': fullWidthCards,
						})
					}
					showUpdatedProductCard={showUpdatedProductCard}
					parentIdentifier={parentIdentifier}
					priority={hasPriorityImage ? index === 0 : false}
					onCardVisible={trackViewExperienceCard}
					transformProductCard={transformProductCard}
					showDescriptors={showDescriptors}
					showBooster={showBooster}
					{...props}
				/>
			));
	} else {
		productCardComps = productIds
			.map(productId => ({
				id: productId,
			}))
			.map((props, index) => (
				<ProductCardComponent
					key={props.id}
					fullWidthCards={fullWidthCards}
					isCardInCarousel
					cardIndex={index}
					className={productCardClassList}
					showUpdatedProductCard={showUpdatedProductCard}
					parentIdentifier={parentIdentifier}
					priority={hasPriorityImage ? index === 0 : false}
					onCardVisible={trackViewExperienceCard}
					{...props}
				/>
			));
	}
	if (productCardComps.length === 0) {
		productCardComps = [0, 1].map(i => <DummyProductCard key={i} />);
	}
	const viewAllLink = showMoreLink ? (
		<Link prefetch={false} href={showMoreLink} className='show-more'>
			<div className={'show-more-container-mobile'}>
				<LSpan className={'view-all-text'}>{showMoreText}</LSpan>
				<ChevronRightSvg />
			</div>
		</Link>
	) : (
		''
	);

	const productGripWrapperClass = classNames({
		'product-grid-wrapper': true,
		'vertical-list': showAsVerticalList,
		[productGridWrapperClassName]: !!productGridWrapperClassName,
	});

	return (
		<div
			ref={productListRef}
			className={`product-list-wrapper ${className || ''}`}
		>
			<div className={productGripWrapperClass}>{productCardComps}</div>
			{productCardComps.length > 1 && showViewAllLink
				? viewAllLink
				: null}
		</div>
	);
};

export default RevampedProductCardGrid;
