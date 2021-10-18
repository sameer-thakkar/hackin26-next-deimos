import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import Link from 'next/link';
import styled, { css } from 'styled-components';
import ProductCardComp from 'Components/common/productCardComponent';
import DummyProductCard from 'Components/common/dummyProductCard';
import wrapWithOnVisible from 'Components/common/wrapWithOnVisible';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import withAmp from 'HOC/withAmp';
import classNames from 'classnames';
import { ChevronRightSvg } from 'Assets/svg/feedPage';
import colors from 'Static/typography/colors';

const ListWrapper = styled.div`
	overflow: visible;
	position: relative;
	margin: 0 -2.4rem 2rem;

	.amp-product-card-wrapper {
		height: 100%;
		width: 100%;
	}
`;

const ampGrid = css`
	overflow-x: auto;
	padding: 0 2.4em 2em;
	transform: translateZ(0);
`;

const grid = css`
	display: flex;
	overflow-x: auto;
	-webkit-overflow-scrolling: touch;
	padding: 1.2em 0 2.4em 2.4em;
	transform: translateZ(0);

	scroll-snap-type: x mandatory;
	scroll-padding: 2.4rem;

	.product-card-on-visible {
		scroll-snap-align: start;
	}

	&::-webkit-scrollbar-track {
		border-radius: 10px;
		background-color: rgba(186, 186, 186, 0.2);
		margin: 0 2.4rem;
	}

	&::-webkit-scrollbar {
		width: 2px;
		height: 2px;
		background-color: transparent;
	}
	&::-webkit-scrollbar-thumb {
		border-radius: 10px;
		width: 75px;
		background-color: ${colors.PURPS};
	}
`;

const GridWrapper = styled.div`
	${({ isAmp }) => (isAmp ? ampGrid : grid)}
`;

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
		const { showCityName } = this.props;
		const renderImageInServer = true;
		return {
			id: productId,
			showCityName,
			renderImageInServer,
			isProductPage: true,
		};
	};

	render() {
		const {
			productIds,
			showMoreLink,
			className,
			showMoreText,
			showMoreLinkHref,
			amp,
		} = this.props;
		const ProductCard = amp ? ProductCardComp : this.ProductCard;
		let productCardComps = productIds
			.map(this.mapProductIdToProps)
			.map(props => (
				<ProductCard
					className={classNames({ 'amp-product-card-wrapper': amp })}
					key={props.id}
					{...props}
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
					<LSpan>{showMoreText}</LSpan>
					<ChevronRightSvg />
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

		return (
			<ListWrapper className={`${className || ''}`}>
				<GridWrapper
					isAmp={amp}
					ref={el => {
						this.onContainerMount(el);
					}}
				>
					{amp ? productCardAmp : productCardComps}
				</GridWrapper>
				{productCardComps.size > 1 ? viewAllLink : null}
			</ListWrapper>
		);
	}
}

export default withAmp(ProductCardGrid);
