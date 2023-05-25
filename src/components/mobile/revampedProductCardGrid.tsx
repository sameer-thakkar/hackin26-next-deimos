import React from 'react';
import Link from 'next/link';
import classNames from 'classnames';

import DummyProductCard from 'Components/common/dummyProductCard';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import ProductCardComp from 'Components/common/productCardComponent';
import wrapWithOnVisible from 'Components/common/wrapWithOnVisible';

import { ChevronRightSvg } from 'Assets/svg/feedPage/ChevronRightSvg';

import { getURLSlugForEntity } from 'Utils/productUtils';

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
};
class RevampedProductCardGrid extends React.PureComponent<Props> {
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
		className: `product-card-on-visible ${
			this.props.fullWidthCards ? 'full-width-mobile-wrapper' : ''
		}`,
		registerOnContainerMount: this.props.horizontal
			? this.registerOnMountListener
			: null,
		horizontal: this.props.horizontal,
	});

	mapProductIdToProps = (productId: any) => {
		const { showCityName } = this.props;
		const renderImageInServer = true;
		return { id: productId, showCityName, renderImageInServer };
	};

	render() {
		const {
			productIds = [],
			productDataList = [],
			showMoreLink,
			className,
			showMoreText,
			showAsVerticalList,
			fullWidthCards,
			showViewAllLink = true,
			lang,
		} = this.props;
		let productCardComps = [];
		if (productDataList.length) {
			productCardComps = productDataList.map((productData, index) => {
				const { productId } = productData;
				const productURL = getURLSlugForEntity({
					product: productData,
					paramLang: lang,
					relative: true,
				});
				return (
					<this.ProductCard
						key={productId}
						//@ts-expect-error
						cardIndex={index}
						id={productId}
						className={classNames({
							'full-width-mobile-card': fullWidthCards,
						})}
						fullWidthCards={fullWidthCards}
						renderImageInServer={false}
						cardData={{ ...productData, productURL }}
					/>
				);
			});
		} else {
			productCardComps = productIds
				.map(this.mapProductIdToProps)
				.map(props => (
					<this.ProductCard
						className={classNames({
							'full-width-mobile-card': fullWidthCards,
						})}
						key={props.id}
						{...props}
						//@ts-expect-error
						fullWidthCards={fullWidthCards}
					/>
				));
		}
		if (productCardComps.length === 0) {
			productCardComps = [0, 1].map(i => <DummyProductCard key={i} />);
		}
		const viewAllLink = showMoreLink ? (
			<Link prefetch={false} href={showMoreLink}>
				<a className='show-more'>
					<div className={'show-more-container-mobile'}>
						<LSpan className={'view-all-text'}>
							{showMoreText}
						</LSpan>
						<ChevronRightSvg />
					</div>
				</a>
			</Link>
		) : (
			''
		);

		const productGripWrapperClass = classNames({
			'product-grid-wrapper': true,
			'vertical-list': showAsVerticalList,
		});

		return (
			<div className={`product-list-wrapper ${className || ''}`}>
				<div
					ref={el => {
						this.onContainerMount(el);
					}}
					className={productGripWrapperClass}
				>
					{productCardComps}
				</div>
				{productCardComps.length > 1 && showViewAllLink
					? viewAllLink
					: null}
			</div>
		);
	}
}

export default RevampedProductCardGrid;
