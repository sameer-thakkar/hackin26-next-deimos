import React from 'react';

import {
	CalendarIconSvg,
	ChatIconSvg,
	DotsIllustrationOneSvg,
	RightArrowIconSvg,
	ShareIconSvg,
} from 'Assets/svg/mobile/needToKnow';

import { openChat } from 'Utils/chatUtils';

import { strings } from 'Constants/strings';

import LSpan from '../common/localizedTags/localizedSpan';

type Props = {
    addToCalendar?: (...args: any[]) => any;
    shareExperience?: (...args: any[]) => any;
};

const NeedToKnow = ({ addToCalendar, shareExperience }: Props) => (
	<div className='need-to-know-content-wrapper'>
		<DotsIllustrationOneSvg className='dots-one' />
		<div className='need-to-know-content'>
			<div className='action-items-list'>
				<div className='calendar-div' onClick={addToCalendar}>
					<CalendarIconSvg className='svg-icon' />
					<div className='text'>
						<LSpan>{strings.CNF_ADD_TO_CALENDER}</LSpan>
					</div>
					<RightArrowIconSvg className='right-arrow-svg' />
				</div>
				<div className='calendar-div' onClick={shareExperience}>
					<ShareIconSvg className='svg-icon' />
					<div className='text'>
						<span>{strings.CNFCM_SHARE_EXPERIENCE}</span>
					</div>
					<RightArrowIconSvg className='right-arrow-svg' />
				</div>
				<div className='calendar-div' onClick={openChat}>
					<ChatIconSvg className='svg-icon' />
					<div className='text'>
						<LSpan>{strings.CMN_LIVE_CHAT}</LSpan>
					</div>
					<RightArrowIconSvg className='right-arrow-svg' />
				</div>
			</div>
		</div>
	</div>
);

export default NeedToKnow;
