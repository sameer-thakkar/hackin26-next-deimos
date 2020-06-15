/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';

/* Components/Containers */
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import LP from 'Components/core/common/localizedTags/localizedParagraph';

const DiscountedFuturesWorking = ({ infoKey, infoHeading, infoSubText }) => (
	<div className='discounted-futures-working-container'>
		<div className='number-container'>
			<div className='number-border'>
				<LSpan className='number'>{infoKey}</LSpan>
			</div>
		</div>
		<div className='content-container'>
			<LSpan className='heading'>{infoHeading}</LSpan>
			<LP className='subtext'>{infoSubText}</LP>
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
