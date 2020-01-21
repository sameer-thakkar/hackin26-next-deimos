import React from 'react';
import PropTypes from 'prop-types';
import EmbedSVG from '../core/common/embedSVG';
import FriendsInvite from '../common/friendsInvite';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import profilePageSvg from '../../../static/svg/profile-page';

const EarnCreditsSection = ({ user }) => {
	const referralToken = user ? user.get('referralToken') : '';
	return (
		<div className='modal-content'>
			<div className='title-content'>
				<LSpan>
					{strings.PROFILE_PAGE.INVITE_SECTION.INVITE_FRIENDS}
				</LSpan>
			</div>
			<div className='piggy-bank-wrapper'>
				<EmbedSVG path={profilePageSvg} symbolID='piggy-bank' />
			</div>
			<div className='invite-text'>
				<LSpan>{strings.PROFILE_PAGE.INVITE_SECTION.TEXT}</LSpan>
			</div>
			<div className='horizontal-line' />
			<div className='invite-title'>
				<LSpan>{strings.PROFILE_PAGE.INVITE_SECTION.TITLE}</LSpan>
			</div>
			<div className='invite-link'>
				<span>{referralToken || '- - - - - -'}</span>
			</div>
			<div className='horizontal-line' />
			<FriendsInvite referralToken={referralToken} user={user} />
		</div>
	);
};

EarnCreditsSection.propTypes = {
	user: PropTypes.object,
};

export default EarnCreditsSection;
