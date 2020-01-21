import React from 'react';
import EmbedSVG from '../core/common/embedSVG';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import LoginWrapper from './loginWrapper';

class HeaderLoginBox extends React.Component {
	constructor(props) {
		super(props);
		this.state = {
			showHover: false,
		};
		this.tourListPageSVG = require('static/svg/tour-list-page.svg');
		this.signInSVG = require('static/svg/sign-in.svg');
	}

	shouldComponentUpdate(_, nextState) {
		const { showHover } = this.state;
		return showHover !== nextState.showHover;
	}

	onMouseLeave = () => {
		this.timer = window.setTimeout(
			() => this.setState({ showHover: false }),
			150,
		);
	};

	onMouseEnter = () => {
		if (this.timer) {
			window.clearTimeout(this.timer);
		}
		this.setState({ showHover: true });
	};

	getPitchItemSvg(index) {
		const pitchItemsSVG = ['dollar', 'time', 'card'];
		return (
			<EmbedSVG
				path={this.signInSVG}
				symbolID={pitchItemsSVG[index] || 'dollar'}
			/>
		);
	}

	getPitchItems() {
		const pitchItems = [
			strings.HEADER_LOGIN_BOX.LOGIN_PITCH_1,
			strings.HEADER_LOGIN_BOX.LOGIN_PITCH_2,
			strings.HEADER_LOGIN_BOX.LOGIN_PITCH_3,
		];

		return pitchItems.map((item, index) => (
			<div className='login-pitch-item-wrapper' key={index}>
				{this.getPitchItemSvg(index)}
				<div className='login-pitch-item'>
					<LSpan>{item}</LSpan>
				</div>
			</div>
		));
	}

	render() {
		const { showHover } = this.state;
		return (
			<div
				className='header-login-box-wrapper'
				onMouseLeave={this.onMouseLeave}
			>
				<div className='login-text' onMouseEnter={this.onMouseEnter}>
					<EmbedSVG
						path={this.signInSVG}
						className='default-user-icon'
						symbolID='default-user-icon'
					/>
					<LSpan>{strings.CMN_SIGN_IN}</LSpan>
					<EmbedSVG
						path={this.tourListPageSVG}
						symbolID='down-no-tail-arrow'
					/>
				</div>
				<div
					className={`login-popup ${showHover ? 'hovered' : ''}`}
					onMouseEnter={this.onMouseEnter}
				>
					<LoginWrapper  cookies={this.props.cookies}/>
					<div className='login-pitch'>
						<div className='login-pitch-header'>
							<LSpan>
								{strings.HEADER_LOGIN_BOX.WHY_JOIN_HEADOUT}
							</LSpan>
						</div>
						<div className='login-pitch-list'>
							{this.getPitchItems()}
						</div>
					</div>
				</div>
			</div>
		);
	}
}

export default HeaderLoginBox;
