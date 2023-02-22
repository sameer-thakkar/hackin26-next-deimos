import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import styled from 'styled-components';
import ProductCardComp from 'Components/common/productCardComponent';
import DummyProductCard from 'Components/common/dummyProductCard';
import wrapWithOnVisible from 'Components/common/wrapWithOnVisible';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { ChevronRightSvg } from 'Assets/svg/feedPage';

const ListWrapper = styled.div`
	overflow: visible;
	position: relative;
	margin: 0 -2.4rem;
`;

const GridWrapper = styled.div`
	display: flex;
	overflow-x: auto;
	-webkit-overflow-scrolling: touch;
	padding: 1.2rem 0.8rem 2.4rem 2.4rem;
	transform: translateZ(0);

	scroll-snap-type: x mandatory;
	scroll-padding: 2.4rem;

	.product-card-on-visible {
		scroll-snap-align: start;
	}

	&::-webkit-scrollbar {
		display: none;
		height: 0;
	}
`;

class ProductCardGrid extends React.PureComponent {
	static propTypes = {
		showMoreText: PropTypes.string,
		showMoreLink: PropTypes.string,
		className: PropTypes.string,
		showCityName: PropTypes.bool,
		horizontal: PropTypes.bool,
		showMoreLinkHref: PropTypes.string,
		isProductPage: PropTypes.bool,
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
		className: 'product-card-on-visible',
		registerOnContainerMount: this.props.horizontal
			? this.registerOnMountListener
			: null,
		horizontal: this.props.horizontal,
	});

	mapProductIdToProps = productId => {
		const { showCityName, isProductPage } = this.props;
		const renderImageInServer = true;

		return {
			id: productId,
			showCityName,
			renderImageInServer,
			isProductPage,
		};
	};

	render() {
		const {
			productIds,
			showMoreLink,
			className,
			showMoreText,
			showMoreLinkHref,
		} = this.props;
		const ProductCard = this.ProductCard;
		let productCardComps = productIds
			.map(this.mapProductIdToProps)
			.map(props => <ProductCard key={props.id} {...props} />);
		if (productCardComps.length === 0) {
			productCardComps = [0, 1].map(i => (
				<DummyProductCard key={i} position={i} />
			));
		}
		const viewAllLink = showMoreLink ? (
			<Link prefetch={false} as={showMoreLink} href={showMoreLinkHref}>
				<a className='show-more'>
					<LSpan>{showMoreText}</LSpan>
					<ChevronRightSvg />
				</a>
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

export default ProductCardGrid;
