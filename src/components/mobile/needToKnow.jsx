import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from 'Components/core/common/embedSVG';
import { openChat } from 'Utils/chatUtils';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

const NeedToKnow = ({ addToCalendar, shareExperience }) => {
	const svg = require('../../../static/svg/mobile/need-to-know.svg');
	return (
		<div className='need-to-know-content-wrapper'>
			<EmbedSvg
				path={svg}
				className='dots-one'
				symbolID='dots-illustration-one'
			/>
			<div className='need-to-know-content'>
				<div className='action-items-list'>
					<div className='calendar-div' onClick={addToCalendar}>
						<EmbedSvg
							path={svg}
							className='svg-icon'
							symbolID='calendar-icon'
						/>
						<div className='text'>
							<LSpan>{strings.CNF_ADD_TO_CALENDER}</LSpan>
						</div>
						<EmbedSvg
							path={svg}
							className='right-arrow-svg'
							symbolID='right-arrow-icon'
						/>
					</div>
					<div className='calendar-div' onClick={shareExperience}>
						<EmbedSvg
							path={svg}
							className='svg-icon'
							symbolID='share-icon'
						/>
						<div className='text'>
							<span>{strings.CNFCM_SHARE_EXPERIENCE}</span>
						</div>
						<EmbedSvg
							path={svg}
							className='right-arrow-svg'
							symbolID='right-arrow-icon'
						/>
					</div>
					<div className='calendar-div' onClick={openChat}>
						<EmbedSvg
							path={svg}
							className='svg-icon'
							symbolID='chat-icon'
						/>
						<div className='text'>
							<LSpan>{strings.CMN_LIVE_CHAT}</LSpan>
						</div>
						<EmbedSvg
							path={svg}
							className='right-arrow-svg'
							symbolID='right-arrow-icon'
						/>
					</div>
				</div>
			</div>
		</div>
	);
};

NeedToKnow.propTypes = {
	addToCalendar: PropTypes.func.isRequired,
	shareExperience: PropTypes.func.isRequired,
};

export default NeedToKnow;
