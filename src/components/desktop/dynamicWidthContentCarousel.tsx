import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';

import ArrowButtonList from 'Components/common/arrowButtonList';

const CarouselContainer = styled.div`
	position: relative;
`;

const CarouselInnerWrapper = styled.div`
	display: inline-flex;
	position: relative;
	width: 100%;
	transition: left 280ms ease-in-out;
`;

const DynamicWidthContentCarousel = ({
	className,
	innerWrapperClassName,
	children,
	isSubCategoryCarousel,
}) => {
	const target = useRef(null);

	const [hidePrevArrow, setHidePrevArrow] = React.useState(true);
	const [hideNextArrow, setHideNextArrow] = React.useState(false);
	const [childrenWidths, setChildrenWidths] = React.useState([]);

	const getChildWidth = child => {
		const offsetWidth = child?.offsetWidth;
		const style = getComputedStyle(child);
		const { marginLeft, marginRight } = style;

		return offsetWidth + parseFloat(marginLeft) + parseFloat(marginRight);
	};

	const onScrollChange = () => {
		const { current: element } = target,
			currentLeft = element?.style?.left,
			scrollWidth = element?.scrollWidth,
			clientWidth = element?.clientWidth;

		if (currentLeft === '0px') setHidePrevArrow(true);
		else setHidePrevArrow(false);

		if (
			scrollWidth === clientWidth ||
			scrollWidth - clientWidth < Math.abs(parseFloat(currentLeft))
		)
			setHideNextArrow(true);
		else setHideNextArrow(false);
	};

	const onPrev = () => {
		const { current: element } = target;
		const elementLeft = element?.style?.left;
		const currentLeft = elementLeft ? parseFloat(elementLeft) : 0;
		let newLeft = 0;

		for (let i = 0; i < childrenWidths?.length - 1; i++) {
			const childWidth = childrenWidths[i];
			newLeft -= childWidth;

			if (Math.abs(currentLeft) <= Math.abs(newLeft)) {
				element.style.left = `${newLeft + childWidth}px`;
				break;
			}
		}
		onScrollChange();
	};

	const onNext = () => {
		const { current: element } = target;
		const elementLeft = element?.style?.left;
		const currentLeft = elementLeft ? parseFloat(elementLeft) : 0;
		let newLeft = 0;

		for (let i = 0; i < childrenWidths?.length - 1; i++) {
			const childWidth = childrenWidths[i];
			newLeft -= childWidth;

			if (currentLeft > newLeft) {
				element.style.left = `${newLeft}px`;
				break;
			}
		}
		onScrollChange();
	};

	useEffect(() => {
		const { current: element } = target;
		const { childElementCount } = element;

		element.style.left = '0px';

		const widthsArray = Array.from(Array(childElementCount)).map(
			(_, index) => getChildWidth(element.children[index]),
		);
		setChildrenWidths(widthsArray);
	}, []);

	useEffect(() => {
		onScrollChange();
	}, []);

	return (
		<CarouselContainer className={className}>
			<ArrowButtonList
				onPrev={onPrev}
				onNext={onNext}
				hidePrev={hidePrevArrow}
				hideNext={hideNextArrow}
				isSubCategoryCarousel={isSubCategoryCarousel}
			>
				<CarouselInnerWrapper
					ref={target}
					className={innerWrapperClassName}
				>
					{children}
				</CarouselInnerWrapper>
			</ArrowButtonList>
		</CarouselContainer>
	);
};

export default DynamicWidthContentCarousel;
