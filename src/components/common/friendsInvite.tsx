import React from 'react';

import { isServer } from 'Utils/envUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getBaseUrl } from 'Utils/urlUtils';

import { DEVICE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import LSpan from './localizedTags/localizedSpan';
import EmbedSVG from './embedSVG';
import LoginWrapper from './loginWrapper';

if (!isServer()) {
	require('Less/common/friends-invite.less');
}

type Props = {
	referralToken?: string;
	user?: any;
};

class FriendsInviteComponent extends React.Component<Props> {
	constructor(props: Props) {
		super(props);
	}

	getSvg = (target: any) => (
		<EmbedSVG path={(this as any).socialSvg} symbolID={target} />
	);

	getShareItems = () => {
		const { referralToken, user } = this.props;
		const shareUrl = `${getBaseUrl()}/invite/${referralToken}`;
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
				{/* @ts-expect-error TS(2554): Expected 1 arguments, but got 0. */}
				{PlatformUtils.detectDevice() === DEVICE_TYPE.MOBILE ? (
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
