import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import moment from 'moment';
import Router from 'next/router';
import { makeTwoDigit } from 'Utils/gen';
import {
	BANNER_DISPLAY_SIZE,
	BANNER_PLATFORM,
	BANNER_TYPES,
	TIMER_INFO_EXPERIMENT,
} from 'Constants/constants';
import Modal from '../common/modal';
import { read, write } from 'Utils/localStorageUtils';
import { log } from 'Utils/logUtils';
import { copyTextToClipboard } from 'Utils/clipboardUtils';
import DangerousHTML from '../common/dangerousHTML';
import { strings } from 'Constants/strings';
import Conditional from '../common/conditional';
import { trackEvent } from 'Utils/analytics';
import { CancelIconSvg } from 'Assets/svg/feedPage';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const BannerWrapper = styled.div`
	display: flex;
	flex: 1;
	margin: 2.5em 1.5em;
	height: 100%;
`;

const BannerSection = styled.div`
	overflow: hidden;
	display: flex;
	flex: 1;
`;

const BannerInfoContent = styled.div`
	display: flex;
	flex: 1.25;
	flex-direction: column;
	justify-content: center;
	background: ${props => {
		const { background } = props;
		if (background && background.color) {
			return background.color;
		}
		return `${colors.WHITE}`;
	}};
	margin: ${props => (props.fullWidth ? '0' : '0')};
`;

const DescriptionSection = styled.div`
	display: flex;
	flex-direction: column;
`;

const ActionSection = styled.div`
	display: flex;
	flex-direction: column;
	width: 100%;
`;

const SecondaryButton = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 1.5em 9em;
	border: ${props =>
		props.isCouponCode ? '1px dashed #545454' : '1px solid #545454'};
	margin-bottom: 1.5em;
`;

const PrimaryButton = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	padding: 1.6em 9em;
	cursor: pointer;
	background: ${colors.PURPS};
`;

const Title = styled.span`
	font-size: 2.5em;
	color: #545454;
	font-family: ${fonts.HALYARD.DISPLAY};
	line-height: 1.27;
	font-weight: 600;
	padding-bottom: 1.6em;
`;

const Text = styled.span`
	font-size: 2.2em;
	font-family: ${props =>
		props.offerInfoText ? 'Avenir' : fonts.HALYARD.DISPLAY};
	color: ${props => (props.actionable ? '#fff' : '#545454')};
	line-height: 1.3;
	font-weight: ${props => (props.offerInfoText ? 'normal' : '500')};
	text-align: center;
`;

const CloseModal = styled.div`
	width: ${props => (props.fullWidth ? '4em' : '2em')};
	height: ${props => (props.fullWidth ? '4em' : '2em')};
	position: absolute;
	right: ${props => (props.fullWidth ? '2.65em' : '1.65em')};
	top: ${props => (props.fullWidth ? '2.65em' : '-3.65em')};
	cursor: pointer;
	&.informational-banner-close-icon {
		top: 1.6em;
		svg {
			fill: ${colors.GREY['44']}!important;
		}
	}
`;

const TermsAndCondition = styled.span`
	font-size: 1.2em;
	font-family: ${fonts.HALYARD.DISPLAY};
	color: #545454;
	line-height: 1.3;
	font-weight: normal;
	margin-top: 1em;
`;

const TimerContainer = styled.div`
	display: flex;
	flex: 1;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	font-size: ${props => (props.fullWidth ? '1.7em' : '1em')};
`;

class TimerPopup extends React.PureComponent {
	static propTypes = {
		location: PropTypes.object,
		city: PropTypes.object,
		showTimerPopUp: PropTypes.bool,
		setShowTimerPopUp: PropTypes.func,
	};

	state = {
		timeRemaining: false,
		isNegativeTime: true,
		openModal: false,
	};

	componentDidMount = () => {
		const {
			isValid,
			openModal,
			d: timeRemaining,
			type,
		} = this.props.bannerInfo;
		if (type === BANNER_TYPES.COUPON && !this.props.shouldNotUseAnalytics) {
			this.sendAnalyticsEvent('Popup Viewed');
		}
		if (openModal && isValid) {
			this.setState({
				openModal: true,
			});
			if (timeRemaining) {
				this.startTimer();
			}
		}
	};

	componentDidUpdate(prevProps) {
		const { showTimerPopUp } = this.props;
		const { isValid, d: timeRemaining } = this.props.bannerInfo;
		if (prevProps.showTimerPopUp !== showTimerPopUp && showTimerPopUp) {
			if (isValid) {
				if (timeRemaining) {
					this.startTimer();
				}
			}
		}
	}

	componentWillUnmount = () => {
		this.clearTimer();
	};

	onModalClose = (fromCTA = false) => {
		const { shouldNotUseAnalytics, setShowTimerPopUp, onPopUpClose } =
			this.props;

		this.setState({
			openModal: false,
		});

		try {
			const storeValue = read(TIMER_INFO_EXPERIMENT);
			storeValue.openModal = false;
			write(TIMER_INFO_EXPERIMENT, storeValue);
		} catch (e) {
			log(e);
		}
		setShowTimerPopUp(false);

		if (!shouldNotUseAnalytics) {
			this.sendAnalyticsEvent('Popup Closed');
		}
		this.clearTimer();

		if (onPopUpClose) {
			onPopUpClose(fromCTA);
		}
	};

	getCloseIconHTML = (displayType, isInformationTypeBanner) => (
		<CloseModal
			className={`close-modal ${
				isInformationTypeBanner ? 'informational-banner-close-icon' : ''
			}`}
			onClick={() => this.onModalClose()}
			fullWidth={displayType === BANNER_DISPLAY_SIZE.FULL}
		>
			<CancelIconSvg />
		</CloseModal>
	);

	getBannerDescriptionHTML = (title, desc, expiryTime, time) => (
		<DescriptionSection>
			{title ? (
				<Title className='block notranslate'>{title}</Title>
			) : null}
			{expiryTime && this.getTimerHTML(time)}
			{desc ? (
				<DangerousHTML
					className={'description'}
					html={`${desc.replace(/\r\n/g, '<br>')}`}
				/>
			) : null}
		</DescriptionSection>
	);

	getActionSection = () => {
		const { actionPrimary, type, c: code, tnc } = this.props.bannerInfo;
		let actionText;
		if (actionPrimary) {
			actionText =
				actionPrimary.text === 'COPY'
					? strings.FREE_TOUR_CONTENT.POPUP_COPY
					: actionPrimary.text;
		}
		if (!actionText) {
			switch (type) {
				default:
					actionText = strings.FREE_TOUR_CONTENT.POPUP_COPY;
					break;
			}
		}

		return (
			<ActionSection>
				<Conditional if={code}>
					<SecondaryButton isCouponCode className='notranslate block'>
						<Text className='block'>{code}</Text>
					</SecondaryButton>
				</Conditional>
				<PrimaryButton
					onClick={() =>
						this.handlePrimaryBannerClick(
							type,
							actionPrimary?.action,
						)
					}
				>
					<Text actionable className='block'>
						{actionText}
					</Text>
				</PrimaryButton>
				<Conditional if={tnc}>
					<TermsAndCondition className='block'>{`* ${tnc}`}</TermsAndCondition>
				</Conditional>
			</ActionSection>
		);
	};

	getTimerHTML = time => {
		const { displayType } = this.props.bannerInfo;
		// Create some utility function for this.
		const days = makeTwoDigit(time.days());
		const hours = makeTwoDigit(time.hours());
		const minutes = makeTwoDigit(time.minutes());
		const seconds = makeTwoDigit(time.seconds());
		const fullWidth = displayType === BANNER_DISPLAY_SIZE.FULL;
		return (
			<TimerContainer fullWidth={fullWidth}>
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
			</TimerContainer>
		);
	};

	getMobilePopup = () => {
		const {
			t: title,
			desc,
			c: code,
			d: expiryTime,
			displayType,
			background,
			type,
		} = this.props.bannerInfo;
		const fullWidth = displayType === BANNER_DISPLAY_SIZE.FULL;
		const isInformationTypeBanner = type === BANNER_TYPES.INFORMATION;
		const { timeRemaining: time, openModal } = this.state;
		let fallBackDescriptionBasedOnType = '';
		let bannerTittle = title;
		switch (type) {
			case BANNER_TYPES.COUPON:
			case undefined: {
				if (code) {
					fallBackDescriptionBasedOnType = `${strings.formatString(
						strings.CPPC_USE_CODE.withoutTitle,
						code,
					)}. ${strings.CPPC_HURRY_LIMITED_TIME}`;
				}
				break;
			}
			default: {
				if (code) {
					fallBackDescriptionBasedOnType = `${strings.formatString(
						strings.CPPC_USE_CODE.withoutTitle,
						code,
					)}. ${strings.CPPC_HURRY_LIMITED_TIME}`;
				}
				break;
			}
		}
		const description = desc || fallBackDescriptionBasedOnType;
		let dimensionsStyle;
		if (background && background.color) {
			dimensionsStyle = {
				backgroundColor: background.color,
			};
		}
		return (
			<Modal
				open={openModal || this.props.showTimerPopUp}
				containerClassName={`timer-mobile-modal-container ${
					isInformationTypeBanner ? 'information-banner-modal' : ''
				}`}
				contentClassName={`timer-mobile-modal-content ${
					displayType === BANNER_DISPLAY_SIZE.FULL
						? 'full-width-banner'
						: ''
				}`}
				dimensionsStyle={dimensionsStyle}
				onRequestClose={this.onModalClose}
			>
				<BannerWrapper>
					{this.getCloseIconHTML(
						displayType,
						isInformationTypeBanner,
					)}
					<BannerSection>
						<BannerInfoContent
							fullWidth={fullWidth}
							background={background}
						>
							{this.getBannerDescriptionHTML(
								bannerTittle,
								description,
								expiryTime,
								time,
							)}
							{this.getActionSection()}
						</BannerInfoContent>
					</BannerSection>
				</BannerWrapper>
			</Modal>
		);
	};

	handlePrimaryBannerClick = (type, action) => {
		if (!this.props.shouldNotUseAnalytics) {
			trackEvent({
				eventName: 'Bi-link Popup Primary Button Clicked',
			});
		}

		switch (type) {
			case BANNER_TYPES.INFORMATION:
				this.onModalClose();
				break;
			case BANNER_TYPES.APPLY_COUPON:
				this.props.onCTAClicked?.();
				this.onModalClose(true);
				break;
			case BANNER_TYPES.COUPON:
			case undefined:
				const { c: code } = this.props.bannerInfo;
				copyTextToClipboard(code, 'Coupon code copied!');
				if (!this.props.shouldNotUseAnalytics) {
					this.sendAnalyticsEvent('Popup Coupon Copied');
				}
				this.onModalClose();
				break;
			case BANNER_TYPES.ACTION:
			default:
				if (action) Router.push(action);
				this.onModalClose();
				break;
		}
	};

	handleSecondaryBannerClick = action => {
		switch (action) {
			case 'COPY': {
				const { c: code } = this.props.bannerInfo;
				copyTextToClipboard(code, 'Coupon code copied!');
				break;
			}
			default:
				Router.push(action);
		}
	};

	clearTimer = () => window.clearInterval(this.timer);

	timeRemaining = duration => {
		const durationLeft = duration - moment(new Date()).valueOf();
		const timeRemaining = moment.duration(durationLeft);
		if (durationLeft < 0) {
			this.clearTimer();
			this.setState({
				isNegativeTime: true,
			});
			this.onModalClose();
		} else {
			this.setState({
				timeRemaining,
				isNegativeTime: false,
			});
		}
	};

	startTimer = () => {
		this.timeRemaining(this.props.bannerInfo.d);
		this.timer = window.setInterval(() => {
			this.timeRemaining(this.props.bannerInfo.d);
		}, 1000);
	};

	sendAnalyticsEvent = eventName => {
		const { c: couponCode } = this.props.bannerInfo;
		trackEvent({
			eventName,
			couponCode,
		});
	};

	render() {
		const { timeRemaining: time, isNegativeTime } = this.state;
		const {
			d: expiryTime,
			isValid,
			displayType,
			platform,
		} = this.props.bannerInfo;
		if (
			!isValid ||
			displayType === BANNER_DISPLAY_SIZE.BOTTOM ||
			displayType === BANNER_DISPLAY_SIZE.TOP ||
			platform === BANNER_PLATFORM.DESKTOP
		) {
			return null;
		}
		if (expiryTime && (!time || isNegativeTime)) {
			return null;
		}
		return this.getMobilePopup();
	}
}

export default TimerPopup;
