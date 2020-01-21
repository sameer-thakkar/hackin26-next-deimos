import React from 'react';
import PropTypes from 'prop-types';
import EnvUtils from 'Utils/envUtils';
import EmbedSvg from 'Components/core/common/embedSVG';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

if (!EnvUtils.isServer()) {
	require('Less/mobile/horizontal-actions.less');
}

const HorizontalAction = ({ addToCalendar, shareExperience }) => {
	const productSvg = require('../../../static/svg/product.svg');
	return (
		<div className='horizontal-actions-wrapper'>
			<div className='one-item' onClick={addToCalendar}>
				<div className='item-svg'>
					<EmbedSvg
						path={productSvg}
						symbolID='add-to-calendar-action'
					/>
				</div>
				<div className='item-text'>
					<LSpan>{strings.CNF_ADD_TO_CALENDER}</LSpan>
				</div>
			</div>
			<div className='one-item' onClick={shareExperience}>
				<div className='item-svg'>
					<EmbedSvg
						path={productSvg}
						symbolID='share-experience-action'
					/>
				</div>
				<div className='item-text'>
					<span>Share Experience</span>
				</div>
			</div>
		</div>
	);
};

HorizontalAction.propTypes = {
	addToCalendar: PropTypes.func.isRequired,
	shareExperience: PropTypes.func.isRequired,
};

export default HorizontalAction;
