import React from 'react';
import PropTypes from 'prop-types';
import EmbedSVG from '../core/common/embedSVG';
import FriendsInvite from '../common/friendsInvite';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

class EarnCreditsSection extends React.Component {
	static propTypes = {
		user: PropTypes.object,
	};

	constructor(props, context) {
		super(props, context);
		this.componentName = 'order-card';
		this.profilePageSvg = require('static/svg/desktop/profile-page.svg');
	}

	getPiggyBankSvg = () => (
		<EmbedSVG path={this.profilePageSvg} symbolID='piggy-bank' />
	);

	getReferralToken() {
		const { user } = this.props;
		if (user) {
			return user.get('referralToken');
		}
		return '';
	}

	getEarnCreditsModal() {
		const { user } = this.props;
		const referralToken = this.getReferralToken();
		return (
			<div className='invite-popup-content'>
				<div className='title-content'>
					<LSpan>
						{strings.PROFILE_PAGE.INVITE_SECTION.INVITE_FRIENDS}
					</LSpan>
				</div>
				<div className='piggy-bank-wrapper'>
					{this.getPiggyBankSvg()}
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
	}

	render() {
		return this.getEarnCreditsModal();
	}
}

export default EarnCreditsSection;
