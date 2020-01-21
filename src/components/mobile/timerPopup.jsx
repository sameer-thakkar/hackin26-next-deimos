import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import moment from 'moment';
import { browserHistory, withRouter } from 'react-router';
import Gen from 'Utils/gen';
import EmbedSVG from 'Components/core/common/embedSVG';
import {
	BANNER_DISPLAY_SIZE,
	BANNER_PLATFORM,
	BANNER_TYPES,
	TIMER_INFO_EXPERIMENT,
} from 'Constants/constants';
import Modal from 'Components/core/common/modal';
import LocalStorage from 'Utils/localStoreUtils';
import LogUtils from 'Utils/logUtils';
import ClipboardUtils from 'Utils/clipboardUtils';
import DangerousHTML from 'Components/core/common/dangerousHTML';
import { strings } from 'Constants/strings';
import Conditional from 'Components/core/common/conditional';
import noSSR from 'Components/core/common/noSSR';
import Analytics from 'Utils/analytics';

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
	background: #fff;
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
	background-image: linear-gradient(76deg, #fd6280, #ec1943);
`;

const Title = styled.span`
	font-size: 2.5em;
	color: #545454;
	font-family: Graphik;
	line-height: 1.27;
	font-weight: 600;
	padding-bottom: 1.6em;
`;

const Text = styled.span`
	font-size: 2.2em;
	font-family: ${props => (props.offerInfoText ? 'Avenir' : 'Graphik')};
	color: ${props => (props.actionable ? '#fff' : '#545454')};
	line-height: 1.3;
	font-weight: ${props => (props.offerInfoText ? 'normal' : '500')};
`;

const CloseModal = styled.div`
	width: ${props => (props.fullWidth ? '4em' : '2em')};
	height: ${props => (props.fullWidth ? '4em' : '2em')};
	position: absolute;
	right: ${props => (props.fullWidth ? '2.65em' : '1.65em')};
	top: ${props => (props.fullWidth ? '2.65em' : '-3.65em')};
	cursor: pointer;
`;

const TermsAndCondition = styled.span`
	font-size: 1.2em;
	font-family: Graphik;
	color: '#545454';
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
		params: PropTypes.object,
		showTimerPopUp: PropTypes.bool,
		setShowTimerPopUp: PropTypes.func,
	};

	constructor(props) {
		super(props);
		this.state = {
			timeRemaining: false,
			isNegativeTime: true,
			openModal: false,
		};
		const { location, city, params } = this.props;
		this.bannerInfo = Gen.getBannerInfo(location, city, params);
		this.feedPageSVG = require('../../../static/svg/feed-page.svg');
	}

	componentDidMount = () => {
		const { isValid, openModal, d: timeRemaining, type } = this.bannerInfo;
		if (type === BANNER_TYPES.COUPON) {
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
		const { location, city, params, showTimerPopUp } = this.props;
		const { isValid, d: timeRemaining } = this.bannerInfo;
		if (prevProps.location !== location || prevProps.city !== city) {
			this.bannerInfo = Gen.getBannerInfo(location, city, params);
		}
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

	onModalClose = () => {
		this.setState({
			openModal: false,
		});
		try {
			const storeValue = LocalStorage.read(TIMER_INFO_EXPERIMENT);
			storeValue.openModal = false;
			LocalStorage.write(TIMER_INFO_EXPERIMENT, storeValue);
		} catch (e) {
			LogUtils.log(e);
		}
		this.props.setShowTimerPopUp(false);
		this.sendAnalyticsEvent('Popup Closed');
		this.clearTimer();
	};

	getCloseIconHTML = displayType => (
		<CloseModal
			className='close-modal'
			onClick={this.onModalClose}
			fullWidth={displayType === BANNER_DISPLAY_SIZE.FULL}
		>
			<EmbedSVG path={this.feedPageSVG} symbolID={'cancel-icon'} />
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
		const { actionPrimary, type, c: code, tnc } = this.bannerInfo;
		let actionText;
		if (actionPrimary) {
			actionText =
				actionPrimary.text === 'COPY'
					? strings.FREE_TOUR_CONTENT.POPUP_COPY
					: actionPrimary.text;
		}
		if (!actionText) {
			actionText = strings.FREE_TOUR_CONTENT.POPUP_COPY;
		}
		switch (type) {
			case BANNER_TYPES.COUPON: {
				return (
					<ActionSection>
						<SecondaryButton
							isCouponCode
							className='notranslate block'
						>
							<Text className='block'>{code}</Text>
						</SecondaryButton>
						<PrimaryButton
							onClick={() =>
								this.handlePrimaryBannerClick(
									actionPrimary.action,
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
			}
			default:
				return (
					<ActionSection>
						<SecondaryButton
							isCouponCode
							className='notranslate block'
						>
							<Text className='block'>{code}</Text>
						</SecondaryButton>
						<PrimaryButton
							onClick={() => this.handlePrimaryBannerClick()}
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
		}
	};

	getTimerHTML = time => {
		const { displayType } = this.bannerInfo;
		// Create some utility function for this.
		const days = Gen.makeTwoDigit(time.days());
		const hours = Gen.makeTwoDigit(time.hours());
		const minutes = Gen.makeTwoDigit(time.minutes());
		const seconds = Gen.makeTwoDigit(time.seconds());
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
			type,
		} = this.bannerInfo;
		const fullWidth = displayType === BANNER_DISPLAY_SIZE.FULL;
		const { timeRemaining: time, openModal } = this.state;
		const description =
			desc ||
			((type === BANNER_TYPES.COUPON || !type) && code
				? `${strings.formatString(
						strings.CPPC_USE_CODE.withoutTitle,
						code,
				  )}. ${strings.CPPC_HURRY_LIMITED_TIME}`
				: '');
		return (
			<Modal
				open={openModal || this.props.showTimerPopUp}
				containerClassName='timer-mobile-modal-container'
				contentClassName={`timer-mobile-modal-content ${
					displayType === BANNER_DISPLAY_SIZE.FULL
						? 'full-width-banner'
						: ''
				}`}
				onRequestClose={this.onModalClose}
			>
				<BannerWrapper>
					{this.getCloseIconHTML(displayType)}
					<BannerSection>
						{/*<BannerDisplayContent fullWidth={fullWidth}>*/}
						{/*	{expiryTime && this.getTimerHTML(time)}*/}
						{/*</BannerDisplayContent>*/}
						<BannerInfoContent fullWidth={fullWidth}>
							{this.getBannerDescriptionHTML(
								title,
								description,
								expiryTime,
								time,
							)}
							{this.getActionSection(code)}
						</BannerInfoContent>
					</BannerSection>
				</BannerWrapper>
			</Modal>
		);
	};

	handlePrimaryBannerClick = action => {
		switch (action) {
			case 'COPY': {
				const { c: code } = this.bannerInfo;
				ClipboardUtils.copyTextToClipboard(code, 'Coupon code copied!');
				this.sendAnalyticsEvent('Popup Coupon Copied');
				this.onModalClose();
				break;
			}
			case undefined: {
				const { c: code } = this.bannerInfo;
				ClipboardUtils.copyTextToClipboard(code, 'Coupon code copied!');
				this.onModalClose();
				break;
			}
			default:
				browserHistory.push(action);
		}
	};

	handleSecondaryBannerClick = action => {
		switch (action) {
			case 'COPY': {
				const { c: code } = this.bannerInfo;
				ClipboardUtils.copyTextToClipboard(code, 'Coupon code copied!');
				break;
			}
			default:
				browserHistory.push(action);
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
		this.timer = window.setInterval(() => {
			this.timeRemaining(this.bannerInfo.d);
		}, 1000);
	};

	sendAnalyticsEvent = eventName => {
		const { c: couponCode } = this.bannerInfo;
		Analytics.trackEvent({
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
		} = this.bannerInfo;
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

export default withRouter(noSSR(TimerPopup));
