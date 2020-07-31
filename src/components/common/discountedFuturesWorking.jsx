import React from 'react';
import PropTypes from 'prop-types';
import LSpan from './localizedTags/localizedSpan';
import LP from './localizedTags/localizedParagraph';
import Conditional from './conditional';

const DiscountedFuturesWorking = ({ infoKey, infoHeading, infoSubText }) => (
	<div className='discounted-futures-working-container'>
		<div className='number-container'>
			<div className='number-border'>
				<LSpan className='number'>{infoKey}</LSpan>
			</div>
		</div>
		<div className='content-container'>
			<LSpan className='heading'>{infoHeading}</LSpan>
			<Conditional if={infoSubText}>
				<LP className='subtext'>{infoSubText}</LP>
			</Conditional>
		</div>
	</div>
);

DiscountedFuturesWorking.propTypes = {
	infoKey: PropTypes.number,
	infoHeading: PropTypes.string,
	infoSubText: PropTypes.string,
	pitchColor: PropTypes.string,
};

export default DiscountedFuturesWorking;
