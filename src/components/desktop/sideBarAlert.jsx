import React from 'react';
import PropTypes from 'prop-types';
import { checkEmail } from 'Utils/validationUtils';
import LocalStoreUtils from 'Utils/localStoreUtils';
import EmbedSvg from '../core/common/embedSVG';
import { updateUserAttributes } from 'Actions/user';
import { strings } from 'Constants/strings';
import LSpan from '../core/common/localizedTags/localizedSpan';

class SideBarAlert extends React.Component {
	static propTypes = {
		tourId: PropTypes.number.isRequired,
		imageSvgSymbol: PropTypes.string.isRequired,
		alertHeader: PropTypes.string.isRequired,
		alertContent: PropTypes.string.isRequired,
		buttonText: PropTypes.string.isRequired,
		buttonColor: PropTypes.string.isRequired,
		sendAlertData: PropTypes.func.isRequired,
		alertType: PropTypes.string.isRequired,
		currentCityCode: PropTypes.string.isRequired,
	};

	constructor(props, context) {
		super(props, context);
		this.key = this.props.alertType + this.props.tourId;
		this.state = {
			email: '',
			hasShake: false,
			transitioning: false,
		};
		this.alertSvg = require('../../../static/svg/alert.svg');
	}

	onEmailInputChange = e => {
		this.setState({ email: e.target.value, hasShake: false });
	};

	hasAlreadySubscribed = () => LocalStoreUtils.read(this.key);

	sendAnalyticsEvent = ({ alertEmail }) => {
		// Note: Alert email is different from user identify email
		updateUserAttributes({ alertEmail });
	};

	sendAlertData = () => {
		if (checkEmail(this.state.email)) {
			this.setState({
				email: this.state.email,
				hasShake: false,
				transitioning: true,
			});
			this.props.sendAlertData({
				email: this.state.email,
				tourId: this.props.tourId,
				cityName: this.props.currentCityCode,
				alertType: this.props.alertType,
			});
			this.sendAnalyticsEvent({ alertEmail: this.state.email });
			window.setTimeout(() => {
				LocalStoreUtils.write(this.key, true);
			}, 1000);
		} else {
			this.setState({ hasShake: true });
		}
	};

	render() {
		const hasAlreadySubscribed = this.hasAlreadySubscribed();
		return hasAlreadySubscribed ? null : (
			<div className='side-bar-alert-wrapper'>
				<div
					className={`${
						this.state.transitioning ? 'hide' : ''
					} side-bar-alert-container`}
				>
					<div className='alert-text-container'>
						<div className='left-container'>
							<EmbedSvg
								path={this.alertSvg}
								symbolID={this.props.imageSvgSymbol}
							/>
						</div>
						<div className='right-container'>
							<div className='info-header'>
								<span>{this.props.alertHeader}</span>
							</div>
							<div className='info-content'>
								<span>{this.props.alertContent}</span>
							</div>
						</div>
					</div>
					<div
						className={`email-container ${
							this.state.hasShake ? 'shake' : ''
						}`}
					>
						<input
							type='text'
							placeholder='Enter email to get notified'
							className='email-input'
							onChange={this.onEmailInputChange}
						/>
					</div>
					<div
						className='alert-button'
						onClick={this.sendAlertData}
						style={{ backgroundColor: this.props.buttonColor }}
					>
						<span className='alert-button-text'>
							{this.props.buttonText}
						</span>
					</div>
				</div>
				<div
					className={`${
						this.state.transitioning ? 'show' : 'hide'
					} success-container`}
				>
					<div className='success-svg'>
						<EmbedSvg
							path={this.alertSvg}
							symbolID='rightTickGreen'
						/>
					</div>
					<div className='success-heading-container'>
						<LSpan className='success-heading'>
							{strings.CMN_AWESOME}
						</LSpan>
					</div>
					<div className='success-text-container'>
						<LSpan className='success-text'>
							{strings.CMN_NOTIFY_YOU}
						</LSpan>
					</div>
				</div>
			</div>
		);
	}
}

export default SideBarAlert;
