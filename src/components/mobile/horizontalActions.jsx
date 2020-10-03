import React from 'react';
import PropTypes from 'prop-types';
import 'Utils/envUtils';
import LSpan from '../common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import {
	AddToCalendarActionSvg,
	ShareExperienceActionSvg,
} from 'Assets/svg/product';

const HorizontalAction = ({ addToCalendar, shareExperience }) => {
	return (
		<div className='horizontal-actions-wrapper'>
			<div className='one-item' onClick={addToCalendar}>
				<div className='item-svg'>
					<AddToCalendarActionSvg />
				</div>
				<div className='item-text'>
					<LSpan>{strings.CNF_ADD_TO_CALENDER}</LSpan>
				</div>
			</div>
			<div className='one-item' onClick={shareExperience}>
				<div className='item-svg'>
					<ShareExperienceActionSvg />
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
