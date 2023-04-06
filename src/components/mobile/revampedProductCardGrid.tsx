import React from 'react';
import Link from 'next/link';
import classNames from 'classnames';

import DummyProductCard from 'Components/common/dummyProductCard';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import ProductCardComp from 'Components/common/productCardComponent';
import wrapWithOnVisible from 'Components/common/wrapWithOnVisible';

import { ChevronRightSvg } from 'Assets/svg/feedPage/ChevronRightSvg';

type Props = {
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
			// @ts-expect-error TS(2339): Property 'productIds' does not exist on type 'Read... Remove this comment to see the full error message
			productIds,
			showMoreLink,
			className,
			showMoreText,
			showAsVerticalList,
			fullWidthCards,
			// @ts-expect-error TS(2339): Property 'showViewAllLink' does not exist on type ... Remove this comment to see the full error message
			showViewAllLink = true,
		} = this.props;
		let productCardComps = productIds
			.map(this.mapProductIdToProps)
			.map((props: any) => (
				<this.ProductCard
					className={classNames({
						'full-width-mobile-card': fullWidthCards,
					})}
					key={props.id}
					{...props}
					fullWidthCards={fullWidthCards}
				/>
			));

		if (productCardComps.length === 0) {
			productCardComps = [0, 1].map(i => (
				<DummyProductCard key={i} position={i} />
			));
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
