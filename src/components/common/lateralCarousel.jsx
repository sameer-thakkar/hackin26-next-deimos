import React, { useCallback, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import ArrowButtonList from 'Components/common/arrowButtonList';

const CarouselWrapper = styled.div`
	position: relative;

	.product-card-wrap {
		margin: 1.2rem;
	}
`;

const InnerCarouselWrapper = styled.div`
	display: inline-flex !important;
	position: relative;
	transition: ${props =>
		props.isSubCategoryCarousel
			? 'left 280ms ease-in-out'
			: 'left 500ms ease-in-out'};
`;

const LateralCarousel = ({
	className,
	children,
	innerWrapperClassName,
	isSubCategoryCarousel,
	isCollectionCarousel,
	elementsToSlide,
	elementsToShow,
	flatArrows,
	isCardsArrowsRequired,
}) => {
	const target = useRef(null);

	const [hidePrev, setHidePrev] = React.useState(true);
	const [hideNext, setHideNext] = React.useState(false);

	const getChildrenAsArray = useCallback(() => {
		if (Array.isArray(children)) return children;
		else if (children) return [children];
		return [];
	}, [children]);

	const getChildWidth = useCallback(() => {
		return target.current.offsetWidth / getChildrenAsArray().length;
	}, [getChildrenAsArray]);

	const prev = () => {
		const element = target.current,
			childWidth = getChildWidth(),
			slideWidth = childWidth * elementsToSlide,
			currentLeft = parseFloat(element.style.left);

		if (parseFloat(currentLeft) + slideWidth > 0)
			element.style.left = `0px`;
		else element.style.left = `${parseFloat(currentLeft) + slideWidth}px`;

		scrollListener();
	};

	const next = () => {
		const element = target.current,
			childWidth = getChildWidth(),
			slideWidth = childWidth * elementsToSlide,
			currentLeft = parseFloat(element.style.left),
			elWidth = element.clientWidth;

		if (
			elWidth - Math.abs(currentLeft) - slideWidth <
			elementsToShow * childWidth
		)
			element.style.left = `-${elWidth - childWidth * elementsToShow}px`;
		else element.style.left = `${currentLeft - slideWidth}px`;

		scrollListener();
	};

	// update the hidePrev and hideNext state after every transition
	const scrollListener = () => {
		const element = target.current,
			currentLeft = parseFloat(element.style.left),
			childWidth = getChildWidth(),
			elWidth = element.clientWidth;

		if (element.style.left === '0px') setHidePrev(true);
		else setHidePrev(false);

		if (Math.abs(currentLeft) + elementsToShow * childWidth === elWidth)
			setHideNext(true);
		else setHideNext(false);
	};

	useEffect(() => {
		target.current.style.left = '0px';
	}, []);

	useEffect(() => {
		const childWidth = getChildWidth();
		const childrenLength = getChildrenAsArray().length;

		if (childWidth * elementsToShow >= childWidth * childrenLength)
			setHideNext(true);
	}, [elementsToShow, getChildWidth, getChildrenAsArray]);
	return (
		<CarouselWrapper className={className}>
			<ArrowButtonList
				onPrev={prev}
				onNext={next}
				hidePrev={hidePrev}
				hideNext={hideNext}
				isSubCategoryCarousel={isSubCategoryCarousel}
				isCollectionCarousel={isCollectionCarousel}
				flatArrows={flatArrows}
				isCardsArrowsRequired={isCardsArrowsRequired}
			>
				<InnerCarouselWrapper
					className={innerWrapperClassName}
					ref={target}
				>
					{children}
				</InnerCarouselWrapper>
			</ArrowButtonList>
		</CarouselWrapper>
	);
};

LateralCarousel.propTypes = {
	className: PropTypes.string,
	initialIndex: PropTypes.number,
	innerWrapperClassName: PropTypes.string,
	elementsToShow: PropTypes.number,
	elementsToSlide: PropTypes.number,
	isSubCategoryCarousel: PropTypes.bool,
	flatArrows: PropTypes.bool,
};

LateralCarousel.defaultProps = {
	initialIndex: 0,
	isSubCategoryCarousel: true,
};

export default LateralCarousel;
