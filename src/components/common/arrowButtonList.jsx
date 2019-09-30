import React from 'react';
import PropTypes from 'prop-types';
import ArrowButton from './arrowButton';

const ArrowButtonList = ({ children, onNext, onPrev, flatArrows }) => (
	<div className='arrow-button-list-wrapper'>
		<div
			className='prev-button-wrapper arrow-button-wrapper'
			onClick={onPrev}
		>
			<ArrowButton className='prev-button' flatArrows={flatArrows} />
		</div>
		<div
			className='next-button-wrapper arrow-button-wrapper'
			onClick={onNext}
		>
			<ArrowButton className='next-button' flatArrows={flatArrows} />
		</div>
		<div className={`arrow-button-list ${flatArrows ? 'flat-arrows' : ''}`}>
			{children}
		</div>
	</div>
);

ArrowButtonList.propTypes = {
	children: PropTypes.node,
	onNext: PropTypes.func,
	onPrev: PropTypes.func,
	flatArrows: PropTypes.bool,
};

export default ArrowButtonList;
