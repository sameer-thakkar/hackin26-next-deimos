import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import Link from 'next/link';
import ProductCardComp from 'Components/common/productCardComponent';
import DummyProductCard from 'Components/common/dummyProductCard';
import wrapWithOnVisible from 'Components/common/wrapWithOnVisible';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import withAmp from 'HOC/withAmp';
import classNames from 'classnames';
import { ChevronRightSvg } from 'Assets/svg/feedPage';

class ProductCardGrid extends React.PureComponent {
	static propTypes = {
		productIds: PropTypes.instanceOf(List),
		showMoreText: PropTypes.string,
		showMoreLink: PropTypes.string,
		className: PropTypes.string,
		showCityName: PropTypes.bool,
		horizontal: PropTypes.bool,
		showMoreLinkHref: PropTypes.string,
		amp: PropTypes.bool,
		fullWidthCards: PropTypes.bool,
		showAsVerticalList: PropTypes.bool,
	};

	onContainerMount = el => {
		this.container = el;
		if (this.container)
			this.onMountListeners.forEach(listener => listener(el));
		this.onMountListeners = [];
	};

	onMountListeners = [];

	registerOnMountListener = onMountListener => {
		if (this.container) {
			onMountListener(this.container);
		} else {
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

	mapProductIdToProps = productId => {
		const { showCityName } = this.props;
		const renderImageInServer = true;
		return { id: productId, showCityName, renderImageInServer };
	};

	render() {
		const {
			productIds,
			showMoreLink,
			className,
			showMoreText,
			showMoreLinkHref,
			amp,
			showAsVerticalList,
			fullWidthCards,
			showViewAllLink = true,
		} = this.props;
		const ProductCard = amp ? ProductCardComp : this.ProductCard;
		let productCardComps = productIds
			.map(this.mapProductIdToProps)
			.map(props => (
				<ProductCard
					className={classNames({
						'amp-product-card-wrapper': amp,
						'full-width-mobile-card': fullWidthCards,
					})}
					key={props.id}
					{...props}
					fullWidthCards={fullWidthCards}
				/>
			));

		if (productCardComps.size === 0) {
			productCardComps = [0, 1].map(i => (
				<DummyProductCard key={i} position={i} />
			));
		}
		const viewAllLink = showMoreLink ? (
			<Link prefetch={false} as={showMoreLink} href={showMoreLinkHref}>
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

		const productCardAmp = (
			<amp-carousel
				className='product-grid-carousel'
				autoplay=''
				controls=''
				height='280'
				width='300'
				layout='responsive'
				type='slides'
			>
				{productCardComps}
			</amp-carousel>
		);
		const productGripWrapperClass = classNames({
			'amp-product-grid-wrapper': amp,
			'product-grid-wrapper': !amp,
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
					{amp ? productCardAmp : productCardComps}
				</div>
				{productCardComps.size > 1 && showViewAllLink
					? viewAllLink
					: null}
			</div>
		);
	}
}

export default withAmp(ProductCardGrid);
