import React from 'react';
import PropTypes from 'prop-types';
import { openChat } from 'Utils/chatUtils';
import EmbedSvg from '../core/common/embedSVG';
import PlatformUtils from 'Utils/platformUtils';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

class MissingAnyInfo extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object.isRequired,
	};

	state = {
		noClick: false,
		yesClick: false,
	};

	onYesClick = () => {
		if (PlatformUtils.isDesktop()) {
			openChat();
		}
		this.setState({ noClick: false, yesClick: true });
	};

	onNoClick = () => {
		this.setState({ noClick: true, yesClick: false });
	};

	componentName = 'missing-info';

	productSvg = require('../../../static/svg/product.svg');

	render() {
		if (this.state.noClick) {
			return (
				<div className='missing-any-info'>
					<div className='missing-title green'>
						<EmbedSvg path={this.productSvg} symbolID='bond-svg' />
						<span>Thank you for your feedback.</span>
					</div>
				</div>
			);
		} else if (this.state.yesClick) {
			const chatHtml = (
				<a className='header-chat-button' onClick={openChat}>
					<LSpan>{strings.CMN_CONTACT.chat}</LSpan>
				</a>
			);
			return (
				<div className='missing-any-info'>
					<div className='missing-title blue'>
						<EmbedSvg path={this.productSvg} symbolID='sad-svg' />
						<span>
							{strings.PPMO_LET_US_KNOW}
							{PlatformUtils.isDesktop() ? ' chat.' : chatHtml}
						</span>
					</div>
				</div>
			);
		}
		return (
			<div className='missing-any-info'>
				<div className='missing-title'>
					<LSpan>{strings.PPMI_MISSING_ANY_INFO}</LSpan>
				</div>
				<div className='action-items'>
					<div onClick={this.onYesClick}>
						<LSpan>{strings.YES}</LSpan>
					</div>
					<div onClick={this.onNoClick}>
						<LSpan>{strings.NO}</LSpan>
					</div>
				</div>
			</div>
		);
	}
}

export default MissingAnyInfo;
