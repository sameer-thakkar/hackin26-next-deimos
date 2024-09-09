import React from 'react';
import Link from 'next/link';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import DummyProductCard from 'Components/common/dummyProductCard';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import ProductCardComp from 'Components/common/productCardComponent';
import wrapWithOnVisible from 'Components/common/wrapWithOnVisible';

import { ChevronRightSvg } from 'Assets/svg/feedPage/ChevronRightSvg';

import { trackEvent } from 'Utils/analytics';
import { getHumanReadableStringFromSanitizedIdentifier } from 'Utils/stringUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

const ListWrapper = styled.div`
	overflow: visible;
	position: relative;
	margin: 0 -1.5rem;
`;

const GridWrapper = styled.div`
	display: flex;
	overflow-x: auto;
	-webkit-overflow-scrolling: touch;
	padding: 0.75rem 0.5rem 1.5rem 1.5rem;
	transform: translateZ(0);

	scroll-snap-type: x mandatory;
	scroll-padding: 1.5rem;

	.product-card-on-visible {
		scroll-snap-align: start;
	}

	&::-webkit-scrollbar {
		display: none;
		height: 0;
	}
`;

type Props = {
	showMoreText?: string;
	showMoreLink?: string;
	className?: string;
	showCityName?: boolean;
	horizontal?: boolean;
	showMoreLinkHref?: string;
	parentIdenfitier?: string;
};

class ProductPageCardGrid extends React.PureComponent<Props> {
	onContainerMount = (el: any) => {
		(this as any).container = el;
		if ((this as any).container)
			// @ts-expect-error TS(2349): This expression is not callable.
			this.onMountListeners.forEach(listener => listener(el));
		this.onMountListeners = [];
	};

	onMountListeners = [];

	registerOnMountListener = (onMountListener: any) => {
		if ((this as any).container) {
			onMountListener((this as any).container);
		} else {
			// @ts-expect-error TS(2345): Argument of type 'any' is not assignable to parame... Remove this comment to see the full error message
			this.onMountListeners.push(onMountListener);
		}
	};

	ProductCard = wrapWithOnVisible(ProductCardComp, {
		percent: -20,
		className: 'product-card-on-visible',
		registerOnContainerMount: this.props.horizontal
			? this.registerOnMountListener
			: null,
		horizontal: this.props.horizontal,
	});

	mapProductIdToProps = (productId: any, index: number) => {
		const { showCityName } = this.props;
		const renderImageInServer = true;
		return {
			id: productId,
			showCityName,
			renderImageInServer,
			isProductPage: true,
			parentIdenfitier: this.props.parentIdenfitier,
			cardIndex: index,
			onCardVisible: this.trackViewExperienceCard,
		};
	};

	trackViewExperienceCard = ({
		id,
		cardIndex,
		cardData,
	}: {
		id: string | number;
		cardIndex: number;
		cardData: any;
	}) => {
		const { parentIdenfitier } = this.props;
		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_CARD_VIEWED,
			[ANALYTICS_PROPERTIES.TGID]: id,
			[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: cardData.name,
			[ANALYTICS_PROPERTIES.SECTION]:
				getHumanReadableStringFromSanitizedIdentifier(
					parentIdenfitier!,
				),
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

	render() {
		const {
			// @ts-expect-error TS(2339): Property 'productIds' does not exist on type 'Read... Remove this comment to see the full error message
			productIds,
			showMoreLink,
			className,
			showMoreText,
			showMoreLinkHref,
		} = this.props;
		const ProductCard = this.ProductCard;
		let productCardComps = productIds
			.map(this.mapProductIdToProps)
			.map((props: any) => <ProductCard key={props.id} {...props} />);

		if (productCardComps.length === 0) {
			productCardComps = [0, 1].map(i => <DummyProductCard key={i} />);
		}
		const viewAllLink = showMoreLink ? (
			<Link
				prefetch={false}
				as={showMoreLink}
				// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
				href={showMoreLinkHref}
				className='show-more'
			>
				<>
					<LSpan>{showMoreText}</LSpan>
					<ChevronRightSvg />
				</>
			</Link>
		) : (
			''
		);

		return (
			<ListWrapper className={`${className || ''}`}>
				<GridWrapper
					ref={el => {
						this.onContainerMount(el);
					}}
				>
					{productCardComps}
				</GridWrapper>
				{productCardComps.length > 1 ? viewAllLink : null}
			</ListWrapper>
		);
	}
}

export default ProductPageCardGrid;
