import React from 'react';
import PropTypes from 'prop-types';
import ArrowButton from './arrowButton';
import Conditional from 'Components/common/conditional';

const ArrowButtonList = ({
	children,
	hidePrev,
	hideNext,
	onPrev,
	onNext,
	flatArrows,
}) => (
	<div className='arrow-button-list-wrapper'>
		<Conditional if={!hidePrev}>
			<div
				className='prev-button-wrapper arrow-button-wrapper'
				onClick={onPrev}
			>
				<ArrowButton className='prev-button' flatArrows={flatArrows} />
			</div>
		</Conditional>
		<Conditional if={!hideNext}>
			<div
				className='next-button-wrapper arrow-button-wrapper'
				onClick={onNext}
			>
				<ArrowButton className='next-button' flatArrows={flatArrows} />
			</div>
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
	onNext: PropTypes.func,
	flatArrows: PropTypes.bool,
};

export default ArrowButtonList;
