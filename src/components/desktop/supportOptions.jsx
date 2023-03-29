import React from 'react';
import PropTypes from 'prop-types';

import { ChatIconSvg, EmailIconSvg } from 'Assets/svg/support';
import { DownNoTailArrowSvg } from 'Assets/svg/tourListPage';

import { openChat } from 'Utils/chatUtils';

import { strings } from 'Constants/strings';

import LSpan from '../common/localizedTags/localizedSpan';

import HoverLink from './hoverLink';

class SupportOptionsDropdown extends React.PureComponent {
	static propTypes = {
		currentCityPhoneNumber: PropTypes.string,
	};

	getSupportText = () => {
		const text = strings.CPTI_SUPPORT;
		return (
			<div className='support-dropdown'>
				<LSpan>{text}</LSpan>
				<DownNoTailArrowSvg />
			</div>
		);
	};

	openChatOnClick = () => {
		openChat();
	};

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
					<a
						className='support-item live-chat'
						onClick={this.openChatOnClick}
					>
						<ChatIconSvg />
						<LSpan>{strings.CMN_CONTACT.liveChat}</LSpan>
					</a>
					<a
						className='support-item email-us'
						href='mailto:support@headout.com'
					>
						<EmailIconSvg />
						<LSpan>{strings.CMN_CONTACT.emailUs}</LSpan>
					</a>
					<a
						className='support-item live-chat'
						href={'https://www.facebook.com/messages/t/headoutapp'}
					>
						<ChatIconSvg />
						<LSpan>{strings.CMN_CONTACT.facebookMessenger}</LSpan>
					</a>
				</div>
			</HoverLink>
		);
	}
}

export default SupportOptionsDropdown;
