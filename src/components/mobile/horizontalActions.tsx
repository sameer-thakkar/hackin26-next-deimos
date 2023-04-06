import React from 'react';

import {
	AddToCalendarActionSvg,
	ShareExperienceActionSvg,
} from 'Assets/svg/product';

import { strings } from 'Constants/strings';

import 'Utils/envUtils';

import LSpan from '../common/localizedTags/localizedSpan';

type Props = {
    addToCalendar?: (...args: any[]) => any;
    shareExperience?: (...args: any[]) => any;
};

const HorizontalAction = ({ addToCalendar, shareExperience }: Props) => {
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

export default HorizontalAction;
