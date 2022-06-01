import React from 'react';
import PropTypes from 'prop-types';
import Router from 'next/router';
import moment from 'moment';
import {
	getHeightForContainerInPixels,
	getNodeFromClassName,
	makeTwoDigit,
} from 'Utils/gen';
import { getBannerInfo } from 'Utils/biLinkHelperUtils';
import { copyTextToClipboard } from 'Utils/clipboardUtils';
import {
	BANNER_PLATFORM,
	BANNER_POSITION,
	BANNER_TYPES,
	BANNER_CLOSE_REASON,
	TIMER_INFO_EXPERIMENT,
} from 'Constants/constants';
import { strings } from 'Constants/strings';
import DangerousHTML from 'Components/common/dangerousHTML';
import { read, write } from 'Utils/localStorageUtils';
import { log } from 'Utils/logUtils';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';
import { isServer } from 'Utils/envUtils';
import { CancelIconSvg } from 'Assets/svg/feedPage';

class TimerBanner extends React.Component {
	static propTypes = {
		location: PropTypes.object,
		city: PropTypes.object,
		params: PropTypes.object,
		pageNode: PropTypes.func,
		headerNode: PropTypes.node,
		setShowTimerPopUp: PropTypes.func,
		onTimerBannerClose: PropTypes.func,
		timerInline: PropTypes.bool,
	};

	state = {
		timeRemaining: false,
		isNegativeTime: true,
		showBanner: false,
	};

	componentDidMount() {
		const { isValid, d } = this.props.bannerInfo;
		if (isValid && d) {
			this.startTimer();
		}
	}

	componentDidUpdate(prevProps) {
		const { callback, pageNode } = this.props;
		const { onClose, isValid, platform } = this.props.bannerInfo;
		// Don't want the banner if position is set to NONE or bannerInfo is invalid.
		if (
			onClose === BANNER_POSITION.NONE ||
			!isValid ||
			platform === BANNER_PLATFORM.DESKTOP
		) {
			return;
		}
		const { timeRemaining: time, isNegativeTime, showBanner } = this.state;
		const { d: expiryTime } = this.props.bannerInfo;
		// Don't want to show this as the expiry for the code is already passed.
		if (expiryTime && (!time || isNegativeTime)) {
			return;
		}
		if (!showBanner && pageNode && getComputedStyle(pageNode)?.height) {
			this.setState(
				{
					showBanner: true,
				},
				() => {
					callback();
				},
			);
		}
		if (showBanner && !(pageNode && getComputedStyle(pageNode)?.height)) {
			this.setState({ showBanner: false });
		}
	}

	componentWillUnmount = () => {
		this.clearTimer();
		if (this.props.pageNode) {
			const mobileHeaderHeight = getHeightForContainerInPixels(
				getNodeFromClassName('mobile-header') ||
					getNodeFromClassName('booking-flow-header'),
			);
			this.props.pageNode.style.paddingTop = `${mobileHeaderHeight}px`;
		}
	};

	/**
	 *
	 * @param {BANNER_CLOSE_REASON} cause - The reason the banner was closed.
	 */
	onBannerClose = cause => {
		this.setState({ showBanner: false });
		this.props.onTimerBannerClose?.(cause);
	};

	getTimerText = time => {
		if (!time) {
			return null;
		}
		let text = '';
		const days = makeTwoDigit(time.days());
		const hours = makeTwoDigit(time.hours());
		const minutes = makeTwoDigit(time.minutes());
		const seconds = makeTwoDigit(time.seconds());

		if (Number(days)) text += `${days}:`;
		if (Number(hours)) text += `${hours}:`;
		if (Number(minutes)) text += `${minutes}:`;
		if (Number(seconds) || Number(seconds) === 0) text += `${seconds}`;
		return text;
	};
	getTimerHTML = time => {
		if (!time) {
			return null;
		}
		const days = makeTwoDigit(time.days());
		const hours = makeTwoDigit(time.hours());
		const minutes = makeTwoDigit(time.minutes());
		const seconds = makeTwoDigit(time.seconds());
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
		const { c: code, isValid, t } = this.props.bannerInfo;
		const title = t ? t : strings.FREE_TOUR_CONTENT.MOBILE_BANNER_TITLE;
		const description = strings.formatString(
			strings.CPPC_USE_CODE_CHECKOUT.WITHOUT_TITLE,
			code,
		);
		if (!isValid) {
			this.props.callback();
			return null;
		}
		return (
			<div
				className={`timer-banner ${
					getNodeFromClassName('booking-flow-header')
						? 'booking-flow-banner'
						: ''
				}`}
			>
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
		const {
			timerInline,
			bannerInfo: { isValid },
		} = this.props;
		if (!isValid) {
			this.props.callback();
			return null;
		}
		let finalDescription = description.replace(/\r\n/g, '<br>');
		if (timerInline) {
			finalDescription = finalDescription.replace(
				'{0}',
				expiryTime ? this.getTimerText(time) : '00:00',
			);
		}
		return (
			<div
				className={`timer-banner with-gradient ${
					getNodeFromClassName('booking-flow-header')
						? 'booking-flow-banner'
						: ''
				}`}
				onClick={this.handleTimeUrgencyBannerClose}
			>
				<div
					className={`timer-description-section  ${
						timerInline ? 'inline-timer' : ''
					}`}
				>
					{description ? (
						<DangerousHTML
							className='description timer-text'
							html={finalDescription}
						/>
					) : null}
					{expiryTime && !timerInline
						? this.getTimerHTML(time)
						: null}
				</div>
				<div
					className='close-banner'
					onClick={() =>
						this.onBannerClose(BANNER_CLOSE_REASON.CLOSE_BUTTON)
					}
				>
					<CancelIconSvg />
				</div>
			</div>
		);
	};

	getActionSection = () => {
		const { actionPrimary, type } = this.props.bannerInfo;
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

		return (
			<div
				className='primary-action-button'
				onClick={() =>
					this.handlePrimaryBannerClick(type, actionPrimary?.action)
				}
			>
				<span>{actionText}</span>
			</div>
		);
	};

	handlePrimaryBannerClick = (type, action) => {
		const { c: code, isBannerSticky = false } = this.props.bannerInfo;
		switch (type) {
			case BANNER_TYPES.COUPON:
			case undefined:
				copyTextToClipboard(code, 'Coupon code copied!');
				if (!isBannerSticky && !this.props.stayOpenOnCTAClick)
					this.onBannerClose(BANNER_CLOSE_REASON.CTA);
				if (this.props.onPrimaryCTAClicked) {
					this.props.onPrimaryCTAClicked();
				}
				break;
			case BANNER_TYPES.ACTION:
			default:
				if (action) Router.push(action);
				if (!isBannerSticky)
					this.onBannerClose(BANNER_CLOSE_REASON.CTA);
				break;
		}
	};

	handleTimeUrgencyBannerClose = () => {
		try {
			const storeValue = read(TIMER_INFO_EXPERIMENT);
			storeValue.openModal = true;
			write(TIMER_INFO_EXPERIMENT, storeValue);
		} catch (e) {
			log(e);
		}
		this.props.setShowTimerPopUp?.(true);
	};

	startTimer = () => {
		this.timer = setInterval(() => {
			this.timeRemaining(this.props.bannerInfo.d);
		}, 1000);
	};

	timeRemaining = duration => {
		const durationLeft = duration - moment(new Date()).valueOf();
		const timeRemaining = moment.duration(durationLeft);
		if (durationLeft < 0) {
			this.clearTimer();
			this.onBannerClose(BANNER_CLOSE_REASON.TIMER);
			this.setState(
				{
					isNegativeTime: true,
				},
				() => {
					this.props.callback();
				},
			);
		} else {
			this.setState({
				timeRemaining,
				isNegativeTime: false,
			});
		}
	};

	shouldHideBanner = () =>
		doesCurrentRouteIncludeString('seatmap-tours', this.props.location) ||
		doesCurrentRouteIncludeString('help', this.props.location);

	handleBannerActionClick = (code, action) => {
		action
			? Router.push(action)
			: copyTextToClipboard(code, 'Coupon code copied!');
	};

	clearTimer = () => window.clearInterval(this.timer);

	bannerInfo = getBannerInfo(
		this.props.location,
		this.props.city,
		this.props.params,
	);

	render() {
		const {
			bannerInfo: { c: code, type, d: expiryTime, t: title },
		} = this.props;
		const { timeRemaining: time, showBanner, isNegativeTime } = this.state;

		if (
			isServer() ||
			this.shouldHideBanner() ||
			!showBanner ||
			(expiryTime && (!time || isNegativeTime))
		) {
			return null;
		}
		let description = '';
		switch (type) {
			case BANNER_TYPES.COUPON:
			case undefined: {
				if (code) {
					description = `${strings.formatString(
						strings.CPPC_USE_CODE_DISCOUNT.WITHOUT_TITLE,
						code,
					)}`;
				}
				break;
			}
			default: {
				if (code) {
					description = title
						? title
						: `${strings.formatString(
								strings.CPPC_USE_CODE.withoutTitle,
								code,
						  )}. ${strings.CPPC_HURRY_LIMITED_TIME}`;
				}
				break;
			}
		}
		switch (type) {
			case BANNER_TYPES.COUPON: {
				return this.getCouponStickyStrip();
			}
			default: {
				return this.getTimeUrgencyStrip(expiryTime, time, description);
			}
		}
	}
}

export default TimerBanner;
