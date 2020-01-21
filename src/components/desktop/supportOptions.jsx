import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router';
import { openChat } from 'Utils/chatUtils';
import HoverLink from './hoverLink';
import EmbedSVG from '../core/common/embedSVG';
import { strings } from 'Constants/strings';
import LSpan from '../core/common/localizedTags/localizedSpan';

class SupportOptionsDropdown extends React.PureComponent {
	static propTypes = {
		currentCityPhoneNumber: PropTypes.string,
	};

	getSupportText = () => {
		const text = strings.CPTI_SUPPORT;
		return (
			<div className='support-dropdown'>
				<LSpan>{text}</LSpan>
				<EmbedSVG
					path={this.tourListPageSVG}
					symbolID='down-no-tail-arrow'
				/>
			</div>
		);
	};

	openChatOnClick = () => {
		openChat();
	};

	supportSVG = require('../../../static/svg/support.svg');

	tourListPageSVG = require('../../../static/svg/tour-list-page.svg');

	render() {
		return (
			<HoverLink
				className={
					'header-element-wrapper block support-div extra-settings-popup-div support-popup-div'
				}
				text={this.getSupportText()}
				isLink={false}
			>
				<div className='content-wrapper'>
					<Link
						className='support-item live-chat'
						onClick={this.openChatOnClick}
					>
						<EmbedSVG path={this.supportSVG} symbolID='chat-icon' />
						<LSpan>{strings.CMN_CONTACT.liveChat}</LSpan>
					</Link>
					<a
						className='support-item email-us'
						href='mailto:support@headout.com'
					>
						<EmbedSVG
							path={this.supportSVG}
							symbolID='email-icon'
						/>
						<LSpan>{strings.CMN_CONTACT.emailUs}</LSpan>
					</a>
					<a
						className='support-item live-chat'
						href={'https://www.facebook.com/messages/t/headoutapp'}
					>
						<EmbedSVG path={this.supportSVG} symbolID='chat-icon' />
						<LSpan>{strings.CMN_CONTACT.facebookMessanger}</LSpan>
					</a>
				</div>
			</HoverLink>
		);
	}
}

export default SupportOptionsDropdown;
