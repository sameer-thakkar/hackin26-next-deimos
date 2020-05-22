import React from 'react';
import PropTypes from 'prop-types';
import { browserHistory } from 'react-router';
import moment from 'moment';
import Gen from 'Utils/gen';
import ClipboardUtils from 'Utils/clipboardUtils';
import {
	BANNER_PLATFORM,
	BANNER_POSITION,
	BANNER_TYPES,
	TIMER_INFO_EXPERIMENT,
} from 'Constants/constants';
import { strings } from 'Constants/strings';
import DangerousHTML from 'Components/core/common/dangerousHTML';
import LocalStorage from 'Utils/localStoreUtils';
import LogUtils from 'Utils/logUtils';
import { doesCurrentRouteIncludesString } from 'Utils/urlUtils';
import EnvUtils from 'Utils/envUtils';

class TimerBanner extends React.Component {
	static propTypes = {
		location: PropTypes.object,
		city: PropTypes.object,
		params: PropTypes.object,
		callback: PropTypes.func,
		setShowTimerPopUp: PropTypes.func,
	};

	state = {
		timeRemaining: false,
		isNegativeTime: true,
		showBanner: false,
	};

	componentDidMount() {
		if (this.bannerInfo.isValid) {
			this.startTimer();
		}
	}

	componentDidUpdate(prevProps) {
		const { location, city, params, callback } = this.props;
		if (prevProps.location !== location || prevProps.city !== city) {
			this.bannerInfo = Gen.getBannerInfo(location, city, params);
		}
		const { onClose, isValid, platform } = this.bannerInfo;
		// Don't want the banner if position is set to NONE or bannerInfo is invalid.
		if (
			onClose === BANNER_POSITION.NONE ||
			!isValid ||
			platform === BANNER_PLATFORM.DESKTOP
		) {
			return;
		}
		const { timeRemaining: time, isNegativeTime, showBanner } = this.state;
		const { d: expiryTime } = this.bannerInfo;
		// Don't want to show this as the expiry for the code is already passed.
		if (expiryTime && (!time || isNegativeTime)) {
			return;
		}
		if (!showBanner) {
			this.setState(
				{
					showBanner: true,
				},
				() => {
					callback();
				},
			);
		}
	}

	componentWillUnmount = () => {
		this.clearTimer();
	};

	getTimerHTML = time => {
		if (!time) {
			return null;
		}
		const days = Gen.makeTwoDigit(time.days());
		const hours = Gen.makeTwoDigit(time.hours());
		const minutes = Gen.makeTwoDigit(time.minutes());
		const seconds = Gen.makeTwoDigit(time.seconds());
		return (
			<div className='timer-section'>
				<div
					className={
						time.days() > 0
							? 'time-counter with-days'
							: 'time-counter'
					}
				>
					{time.days() > 0 ? (
						<div className='item'>
							<div className='box'>
								<span>{days}</span>
							</div>
							<div className='desc'>
								<span>days</span>
							</div>
						</div>
					) : null}
					{time.days() > 0 ? (
						<div className='partition'>
							<span>:</span>
						</div>
					) : null}
					<div className='item'>
						<div className='box'>
							<span>{hours}</span>
						</div>
						<div className='desc'>
							<span>hrs</span>
						</div>
					</div>
					<div className='partition'>
						<span>:</span>
					</div>
					<div className='item'>
						<div className='box'>
							<span>{minutes}</span>
						</div>
						<div className='desc'>
							<span>mins</span>
						</div>
					</div>
					<div className='partition'>
						<span>:</span>
					</div>
					<div className='item'>
						<div className='box'>
							<span>{seconds}</span>
						</div>
						<div className='desc'>
							<span>sec</span>
						</div>
					</div>
				</div>
			</div>
		);
	};

	getCouponStickyStrip = () => {
		const { c: code, isValid } = this.bannerInfo;
		const title = strings.FREE_TOUR_CONTENT.MOBILE_BANNER_TITLE;
		const description = strings.formatString(
			strings.CPPC_USE_CODE_CHECKOUT.WITHOUT_TITLE,
			code,
		);
		if (!isValid) {
			this.props.callback();
			return null;
		}
		return (
			<div className='timer-banner'>
				<div className='sticky-banner-description-section'>
					{title ? (
						<div className='title'>
							<span>{title}</span>
						</div>
					) : null}
					{description ? (
						<DangerousHTML
							className={'description'}
							html={`${description.replace(/\r\n/g, '<br>')}`}
						/>
					) : null}
				</div>
				<div className='partition-section' />
				<div className='action-section-coupon-banner'>
					{this.getActionSection()}
				</div>
			</div>
		);
	};

	getTimeUrgencyStrip = (expiryTime, time, description) => {
		const { isValid } = this.bannerInfo;
		if (!isValid) {
			this.props.callback();
			return null;
		}
		return (
			<div
				className='timer-banner with-gradient'
				onClick={this.handleTimeUrgencyBannerClose}
			>
				<div className='timer-description-section'>
					{description ? (
						<DangerousHTML
							className='description timer-text'
							html={`${description.replace(/\r\n/g, '<br>')}`}
						/>
					) : null}
					{expiryTime ? this.getTimerHTML(time) : null}
				</div>
			</div>
		);
	};

	getActionSection = () => {
		const { actionPrimary, type } = this.bannerInfo;
		let actionText;
		if (actionPrimary) {
			actionText =
				actionPrimary.text === 'COPY'
					? strings.CPPC_COPY_CODE
					: actionPrimary.text;
		}
		if (!actionText) {
			actionText = strings.FREE_TOUR_CONTENT.POPUP_COPY;
		}
		switch (type) {
			case BANNER_TYPES.COUPON: {
				return (
					<div
						className='primary-action-button'
						onClick={() =>
							this.handlePrimaryBannerClick(actionPrimary.action)
						}
					>
						<span>{actionText}</span>
					</div>
				);
			}
			default:
				return (
					<div
						className='primary-action-button'
						onClick={() => this.handlePrimaryBannerClick()}
					>
						<span>{strings.CPPC_COPY_DISCOUNT_CODE}</span>
					</div>
				);
		}
	};

	handlePrimaryBannerClick = action => {
		const { c: code, isBannerSticky = false } = this.bannerInfo;
		switch (action) {
			case 'COPY': {
				ClipboardUtils.copyTextToClipboard(code, 'Coupon code copied!');
				if (!isBannerSticky) this.onBannerClose();
				break;
			}
			case undefined: {
				ClipboardUtils.copyTextToClipboard(code, 'Coupon code copied!');
				if (!isBannerSticky) this.onBannerClose();
				break;
			}
			default:
				browserHistory.push(action);
		}
	};

	handleTimeUrgencyBannerClose = () => {
		try {
			const storeValue = LocalStorage.read(TIMER_INFO_EXPERIMENT);
			storeValue.openModal = true;
			LocalStorage.write(TIMER_INFO_EXPERIMENT, storeValue);
		} catch (e) {
			LogUtils.log(e);
		}
		this.props.setShowTimerPopUp(true);
	};

	startTimer = () => {
		this.timer = setInterval(() => {
			this.timeRemaining(this.bannerInfo.d);
		}, 1000);
	};

	timeRemaining = duration => {
		const durationLeft = duration - moment(new Date()).valueOf();
		const timeRemaining = moment.duration(durationLeft);
		if (durationLeft < 0) {
			this.clearTimer();
			this.setState({
				isNegativeTime: true,
			});
		} else {
			this.setState({
				timeRemaining,
				isNegativeTime: false,
			});
		}
	};

	shouldHideBanner = () =>
		doesCurrentRouteIncludesString(
			'seatmap-variant',
			this.props.location,
		) || doesCurrentRouteIncludesString('help', this.props.location);

	handleBannerActionClick = (code, action) => {
		action
			? browserHistory.push(action)
			: ClipboardUtils.copyTextToClipboard(code, 'Coupon code copied!');
	};

	clearTimer = () => window.clearInterval(this.timer);

	bannerInfo = Gen.getBannerInfo(
		this.props.location,
		this.props.city,
		this.props.params,
	);

	render() {
		if (
			EnvUtils.isServer() ||
			this.shouldHideBanner() ||
			!this.state.showBanner
		) {
			return null;
		}
		const { c: code, type, d: expiryTime } = this.bannerInfo;
		const { timeRemaining: time } = this.state;
		const description =
			(type === BANNER_TYPES.COUPON || !type) && code
				? `${strings.formatString(
						strings.CPPC_USE_CODE_DISCOUNT.WITHOUT_TITLE,
						code,
				  )}`
				: '';
		return type === BANNER_TYPES.COUPON
			? this.getCouponStickyStrip()
			: this.getTimeUrgencyStrip(expiryTime, time, description);
	}
}

export default TimerBanner;
