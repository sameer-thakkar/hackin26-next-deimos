import React from 'react';

import { StyledDot1, StyledDotsContainer, StyledDotsList } from './style';

const getLimitDelta = (limit: any) => {
	return Math.floor(limit / 2);
};
const inFirstHalf = (index: any, limit: any) => {
	const limitDelta = getLimitDelta(limit);
	return index <= limitDelta;
};
const inLastHalf = (index: any, limit: any, total: any) => {
	const limitDelta = getLimitDelta(limit);
	return total - index - 1 <= limitDelta;
};

const calcTranslateX = (
	activeIndex: any,
	limit: any,
	total: any,
	sizeInPx: any,
) => {
	const limitDelta = getLimitDelta(limit);

	if (inFirstHalf(activeIndex, limit)) return 0;
	if (inLastHalf(activeIndex, limit, total)) {
		return (total - limit) * (sizeInPx + 4);
	}

	return (activeIndex - limitDelta) * (sizeInPx + 4);
};
const isAtCenter = (currentIndex: any, activeIndex: any, limit: any) => {
	const limitDelta = getLimitDelta(limit);
	return (
		currentIndex > activeIndex - limitDelta &&
		currentIndex < activeIndex + limitDelta
	);
};

const isNormalScale = (
	currentIndex: any,
	activeIndex: any,
	limit: any,
	total: any,
) => {
	const limitDelta = getLimitDelta(limit);

	if (
		(inFirstHalf(activeIndex, limit) && currentIndex < limit - 1) ||
		(inLastHalf(activeIndex, limit, total) &&
			currentIndex >= total + 1 - limit)
	)
		return true;

	return (
		(inFirstHalf(currentIndex, limit) && activeIndex < limitDelta + 1) ||
		(inLastHalf(currentIndex, limit, total) &&
			activeIndex > total - limitDelta - 2) ||
		isAtCenter(currentIndex, activeIndex, limit)
	);
};

// @ts-expect-error TS(7031): Binding element 'total' implicitly has an 'any' ty... Remove this comment to see the full error message
const SwiperIndicator = ({ activeIndex = 0, total, limit = 5, size = 1 }) => {
	const sizeInPx = size * 5;
	const containerWidth = (sizeInPx + 4) * limit;

	const translateX = calcTranslateX(activeIndex, limit, total, sizeInPx);

	return (
		<StyledDotsContainer $maxWidth={containerWidth}>
			<StyledDotsList $translateX={translateX}>
				{Array.from({ length: total }).map((_, index) => (
					<SwiperDot1
						normalScale={isNormalScale(
							index,
							activeIndex,
							limit,
							total,
						)}
						isActive={index === activeIndex}
						key={index}
					/>
				))}
			</StyledDotsList>
		</StyledDotsContainer>
	);
};

const SwiperDot1 = ({
	isActive = false,
	normalScale = false,
	...otherProps
}) => {
	return (
		<StyledDot1
			$active={isActive}
			$scaleDown={!normalScale}
			{...otherProps}
		/>
	);
};
export default SwiperIndicator;
