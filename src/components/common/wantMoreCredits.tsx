import React from 'react';

import {
	CopyIconSvg,
	EmailIconSvg,
	FbIconSvg,
	TwitterIconSvg,
} from 'Assets/svg/shareItems';

import { copyTextToClipboard } from 'Utils/clipboardUtils';
import { isServer } from 'Utils/envUtils';
import { getBaseUrl } from 'Utils/urlUtils';

if (!isServer()) {
	require('Less/common/want-more-credits.less');
}

type Props = {
	referralToken?: string;
};

class WantMoreCredits extends React.Component<Props> {
	render() {
		const credits = '$10';
		const shareUrl = `${getBaseUrl()}/invite/${this.props.referralToken}`;
		return (
			<div className='want-more-credits-wrapper'>
				<div className='credits-more'>
					<div className='credits-more-wrapper-1'>
						<div className='credits-more-heading'>
							Want more credits?
						</div>
						<div className='credits-more-desc'>{`Invite friends and earn ${credits} when they make their first booking with us.`}</div>
					</div>
					<div className='credits-more-wrapper-2'>
						<div className='credits-more-social'>
							<a
								rel='noreferrer noopener'
								target='_blank'
								href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
								className='block credits-more-email'
							>
								<div className='svg'>
									<FbIconSvg />
								</div>
								<div className='text'>Facebook</div>
							</a>
							<a
								rel='noreferrer noopener'
								target='_blank'
								href={`mailto:?subject=Join Headout and go out on an exprience now.&body=Hey. Signup with Headout using my invite link and get ${credits} ${shareUrl}`}
								className='block credits-more-email'
							>
								<div className='svg'>
									<EmailIconSvg />
								</div>
								<div className='text'>Email Link</div>
							</a>
							<div
								className='block credits-more-text'
								// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
								onClick={() => copyTextToClipboard(shareUrl)}
							>
								<div className='svg'>
									<CopyIconSvg />
								</div>
								<div className='text'>Copy Link</div>
							</div>
							<a
								rel='noreferrer noopener'
								target='_blank'
								href={`http://twitter.com/home?status=Hey, Headout gives you an easy way to be spontaneous and book experiences on the go! Sign up now and get ${credits} off your first adventure. ${shareUrl}`}
								className='block credits-more-twitter'
							>
								<div className='svg'>
									<TwitterIconSvg />
								</div>
								<div className='text'>Twitter</div>
							</a>
						</div>
					</div>
				</div>
			</div>
		);
	}
}

export default WantMoreCredits;
