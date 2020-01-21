import React from 'react';
import PropTypes from 'prop-types';
import EnvUtils from 'Utils/envUtils';
import EmbedSvg from 'Components/core/common/embedSVG';
import ClipboardUtils from 'Utils/clipboardUtils';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

if (!EnvUtils.isServer()) {
	require('Less/mobile/share-experience.less');
}

class ShareExperience extends React.Component {
	constructor(props, context) {
		super(props, context);
		this.svg = require('../../../static/svg/share-items.svg');
		this.state = {
			isIE: false,
		};
	}
	render() {
		return (
			<div className='share-experience-wrapper'>
				<div className='title-section'>
					<LSpan>{strings.CNFCM_SHARE_EXPERIENCE}</LSpan>
					<EmbedSvg
						path={this.svg}
						onClick={this.props.onClose}
						className='dots-one'
						symbolID='cross-icon'
					/>
				</div>
				<div className='content-section'>
					<div className='items'>
						<a
							className='one-item'
							rel='noreferrer noopener'
							target='_blank'
							href={`https://www.facebook.com/sharer/sharer.php?u=${this.props.shareUrl}`}
						>
							<EmbedSvg path={this.svg} symbolID='fb-icon' />
							<LSpan>{strings.CNFCM_SHARE.FB}</LSpan>
						</a>
						<a
							className='one-item'
							rel='noreferrer noopener'
							target='_blank'
							href={`http://twitter.com/share?url=${this.props.shareUrl}`}
						>
							<EmbedSvg path={this.svg} symbolID='twitter-icon' />
							<LSpan>{strings.CNFCM_SHARE.TWITTER}</LSpan>
						</a>
						<a
							className='one-item'
							onClick={() =>
								ClipboardUtils.copyTextToClipboard(
									this.props.shareUrl,
								)
							}
						>
							<EmbedSvg path={this.svg} symbolID='copy-icon' />
							<LSpan>{strings.CMN_COPY_LINK}</LSpan>
						</a>
						<a
							className='one-item'
							rel='noreferrer noopener'
							target='_blank'
							href={`mailto:?subject=I just booked a tour on Headout.&body=Tour link ${this.props.shareUrl}`}
						>
							<EmbedSvg path={this.svg} symbolID='email-icon' />
							<LSpan>{strings.CNFCM_SHARE.EMAIL}</LSpan>
						</a>
					</div>
				</div>
			</div>
		);
	}
}

ShareExperience.propTypes = {
	onClose: PropTypes.func.isRequired,
	shareUrl: PropTypes.string.isRequired,
};

export default ShareExperience;
