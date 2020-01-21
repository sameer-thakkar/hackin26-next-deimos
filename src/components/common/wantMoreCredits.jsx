import React from 'react';
import PropTypes from 'prop-types';
import EnvUtils from 'Utils/envUtils';
import EmbedSvg from '../core/common/embedSVG';
import UrlUtils from 'Utils/urlUtils';
import ClipboardUtils from 'Utils/clipboardUtils';

if (!EnvUtils.isServer()) {
	require('Less/common/want-more-credits.less');
}

class WantMoreCredits extends React.Component {
	shareSvg = require('../../../static/svg/share-items.svg');

	render() {
		/* eslint-disable max-len */
		const credits = '$10';
		const shareUrl = `${UrlUtils.getBaseUrl()}/invite/${
			this.props.referralToken
		}`;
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
									<EmbedSvg
										path={this.shareSvg}
										symbolID='fb-icon'
									/>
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
									<EmbedSvg
										path={this.shareSvg}
										symbolID='email-icon'
									/>
								</div>
								<div className='text'>Email Link</div>
							</a>
							<div
								className='block credits-more-text'
								onClick={() =>
									ClipboardUtils.copyTextToClipboard(shareUrl)
								}
							>
								<div className='svg'>
									<EmbedSvg
										path={this.shareSvg}
										symbolID='copy-icon'
									/>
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
									<EmbedSvg
										path={this.shareSvg}
										symbolID='twitter-icon'
									/>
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

WantMoreCredits.propTypes = {
	referralToken: PropTypes.string.isRequired,
};

export default WantMoreCredits;
