import React from 'react';
import PropTypes from 'prop-types';

export const SidePopup = props => (
	<div className='help-popup-wrapper'>
		<div className='pop-up-cancel-cta' onClick={props.closeSidePopup}>
			<img src='https://cdn-imgix-open.headout.com/Home%20Page/noun-cancel-1580467@3x.png' />
		</div>
		<h2>Call us on our 24/7 helpline</h2>
		<a href='tel:+1 347 897 0100'>
			<img src='https://cdn-imgix-open.headout.com/Home%20Page/ea-96390-badabde-0-fcca-95-c-181-f-4-c-40-fe@3x.png' />
			<span>+1 347 897 0100</span>
		</a>
		<a href='tel:+44 (20) 38747322'>
			<img src='https://cdn-imgix-open.headout.com/Home%20Page/1280-px-flag-of-the-united-kingdom-svg@3x.png' />
			<span>+44 (20) 38747322</span>
		</a>
		<a href='tel:+33 (1) 85640771'>
			<img src='https://cdn-imgix-open.headout.com/Home%20Page/3759217-f-3-e-9-e-6131272-e-59295-d-8247-bc@3x.png' />
			<span>+33 (1) 85640771</span>
		</a>
	</div>
);

SidePopup.propTypes = {
	closeSidePopup: PropTypes.func.isRequired,
};

export default class HelpStrip extends React.Component {
	constructor(props) {
		super(props);
		this.state = {
			isSidePopupActive: false,
		};
	}

	openChatPopUp = () => {
		window.LC_API.open_chat_window();
	};
	openChat = () => {
		if (window.LC_API && window.LC_API.open_chat_window) {
			this.openChatPopUp();
		}
	};
	openSidePopup = () => this.setState({ isSidePopupActive: true });

	closeSidePopup = () => this.setState({ isSidePopupActive: false });

	render() {
		const { isSidePopupActive } = this.state;
		return (
			<div className='need-help-strip'>
				<h2>Still need help?</h2>
				<div className='need-help-btn-wrapper'>
					<a href='mailto:support@headout.com'>Email us</a>
					<a onClick={this.openChat}>Chat with us</a>
					<a onClick={this.openSidePopup}>Call us</a>
				</div>
				{isSidePopupActive && (
					<SidePopup closeSidePopup={this.closeSidePopup} />
				)}
			</div>
		);
	}
}
