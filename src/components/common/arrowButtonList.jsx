import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import ArrowButton from './arrowButton';
import Conditional from 'Components/common/conditional';

const ArrowButtonWrapper = styled.div`
	position: relative;
	height: 100%;
	width: 3.6em;
	z-index: 10;
`;

const ArrowButtonList = ({
	children,
	onNext,
	onPrev,
	flatArrows,
	isCollectionCarousel,
	hidePrev,
	hideNext,
}) => (
	<div className='arrow-button-list-wrapper'>
		<Conditional if={!hidePrev}>
			<ArrowButtonWrapper
				className={`arrow-button-wrapper prev-button-wrapper ${
					isCollectionCarousel ? 'adjust-top' : ''
				}`}
				onClick={onPrev}
			>
				<ArrowButton className='prev-button' flatArrows={flatArrows} />
			</ArrowButtonWrapper>
		</Conditional>
		<Conditional if={!hideNext}>
			<ArrowButtonWrapper
				className={`arrow-button-wrapper next-button-wrapper ${
					isCollectionCarousel ? 'adjust-top' : ''
				}`}
				onClick={onNext}
			>
				<ArrowButton className='next-button' flatArrows={flatArrows} />
			</ArrowButtonWrapper>
		</Conditional>
		<Conditional if={children}>
			<div
				className={`arrow-button-list ${
					flatArrows ? 'flat-arrows' : ''
				}`}
			>
				{children}
			</div>
		</Conditional>
	</div>
);

ArrowButtonList.propTypes = {
	children: PropTypes.node,
	hidePrev: PropTypes.bool,
	hideNext: PropTypes.bool,
	onPrev: PropTypes.func,
	isCollectionCarousel: PropTypes.bool,
	isSubCategoryCarousel: PropTypes.bool,
	onNext: PropTypes.func,
	flatArrows: PropTypes.bool,
};

export default ArrowButtonList;
