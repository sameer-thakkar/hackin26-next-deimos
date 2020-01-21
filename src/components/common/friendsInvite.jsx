import React from 'react';
import PropTypes from 'prop-types';
import EnvUtils from 'Utils/envUtils';
import EmbedSVG from 'Components/core/common/embedSVG';
import UrlUtils from 'Utils/urlUtils';
import PlatformUtils from 'Utils/platformUtils';
import { DEVICE_TYPE } from 'Constants/constants';
import LoginWrapper from './loginWrapper';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

if (!EnvUtils.isServer()) {
	require('Less/common/friends-invite.less');
}

class FriendsInviteComponent extends React.Component {
	static propTypes = {
		referralToken: PropTypes.string,
		user: PropTypes.object,
	};

	constructor(props) {
		super(props);
		this.socialSvg = require('../../../static/svg/social.svg');
	}

	getSvg = target => <EmbedSVG path={this.socialSvg} symbolID={target} />;

	getShareItems = () => {
		const { referralToken, user } = this.props;
		const shareUrl = `${UrlUtils.getBaseUrl()}/invite/${referralToken}`;
		if (!referralToken) {
			return (
				<div>
					<div className='invite-title red'>
						<LSpan>{strings.FI_WAIT}</LSpan>
					</div>
					<div className='invite-text'>
						<LSpan>{strings.FI_TRY}</LSpan>
					</div>
					<LoginWrapper user={user} />
				</div>
			);
		}
		return (
			/* eslint-disable max-len */
			<div className='share-items-list'>
				<a
					href={`mailto:?subject=Join Headout and go out on an exprience now.&body=Hey. Signup with Headout using my invite link and get $10 ${shareUrl}`}
					className='one-item email block'
				>
					{this.getSvg('email')}
					<span>Email Invite</span>
				</a>
				<a
					href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
					className='one-item facebook block'
				>
					{this.getSvg('facebook')}
					<span>Facebook Invite</span>
				</a>
				{PlatformUtils.deviceType() === DEVICE_TYPE.MOBILE ? (
					<a
						href={`whatsapp://send?text=Hey. Signup with Headout using my invite link and get $10. ${shareUrl}`}
						className='one-item whatsapp block'
					>
						{this.getSvg('whatsapp')}
						<span>WhatsApp Invite</span>
					</a>
				) : null}
			</div>
		);
	};

	componentName = 'friends-invite-section';

	render() {
		return (
			<div className='friends-invite-section'>{this.getShareItems()}</div>
		);
	}
}

export default FriendsInviteComponent;
