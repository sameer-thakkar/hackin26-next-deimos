import React from 'react';
import PropTypes from 'prop-types';
import CitySelector from './citySelector';
import { checkEmail } from 'Utils/validationUtils';
import { ALERT_TYPE } from 'Constants/constants';
import LocalStoreUtils from 'Utils/localStoreUtils';
import EmbedSvg from '../core/common/embedSVG';
import Analytics from 'Utils/analytics';
import requestAnimationFrame from 'Utils/requestAnimFrameShimLayer';

// Because of this user can't subscribe for multiple cities. Shall we make the user subscribe to multiple cities?
const key = ALERT_TYPE.FOOTER_EMAIL_ALERT;

class FooterEmailAlert extends React.Component {
	static propTypes = {
		citiesMap: PropTypes.object.isRequired,
		currentCityCode: PropTypes.string,
		sendAlertData: PropTypes.func.isRequired,
	};

	constructor(props, context) {
		super(props, context);
		this.state = {
			email: '',
			currentCityCode: this.props.currentCityCode,
			hasShake: false,
			transitioning: false,
			hasAlreadySubscribed: true,
		};
		this.alertSvg = require('../../../static/svg/alert.svg');
	}

	componentDidMount() {
		requestAnimationFrame(this.checkHasAlreadySubscribed);
	}

	onCitySelected = selectedCityCode => {
		this.setState({ currentCityCode: selectedCityCode, hasShake: false });
	};

	onEmailInputChange = e => {
		this.setState({ email: e.target.value, hasShake: false });
	};

	hasAlreadySubscribed = () => LocalStoreUtils.read(key);

	checkHasAlreadySubscribed = () => {
		this.setState({ hasAlreadySubscribed: this.hasAlreadySubscribed() });
	};

	sendAlertData = () => {
		if (checkEmail(this.state.email)) {
			this.setState({
				email: this.state.email,
				currentCityCode: this.state.currentCityCode,
				hasShake: false,
				transitioning: true,
			});
			this.props.sendAlertData({
				email: this.state.email,
				cityName: this.state.currentCityCode,
				alertType: ALERT_TYPE.FOOTER_EMAIL_ALERT,
			});
			Analytics.identifyUser({
				email: this.state.email,
				homeCity: this.state.currentCityCode,
			});
			window.setTimeout(() => {
				LocalStoreUtils.write(key, true);
			}, 1000);
		} else {
			this.setState({ hasShake: true });
		}
	};

	render() {
		return this.state.hasAlreadySubscribed ? null : (
			<div className='footer-alert-container'>
				<div className='left-info-container'>
					<div className='info-header'>
						Do you have a fear of missing out?
					</div>
					<div className='info-content'>
						Join tens of thousands of people who wake up to our
						newsletter every week. It’s a curated list of the
						coolest events, activities and deals trending in your
						city for the next 7 days.
					</div>
				</div>
				<div className='right-action-container'>
					<div
						className={`${
							this.state.transitioning ? 'hide' : ''
						} email-city-container`}
					>
						<div
							className={`email-container ${
								this.state.hasShake ? 'shake' : ''
							}`}
						>
							<input
								type='email'
								placeholder='Enter your email address'
								className='email-input'
								onChange={this.onEmailInputChange}
							/>
						</div>
						<div className='city-selector-outer-wrapper'>
							<CitySelector
								onCitySelected={this.onCitySelected}
								shallNotTransit={true}
							/>
						</div>
						<div
							className='alert-button'
							onClick={this.sendAlertData}
						>
							<span>JOIN US</span>
						</div>
					</div>
					<div
						className={`${
							this.state.transitioning ? '' : 'hide'
						} success-container`}
					>
						<div className='image-container'>
							<EmbedSvg
								path={this.alertSvg}
								symbolID='rightTickWhite'
							/>
						</div>
						<div className='success-text-container'>
							<span className='success-text'>
								Awesome! Thanks for joining us!
							</span>
						</div>
					</div>
				</div>
			</div>
		);
	}
}

export default FooterEmailAlert;
