import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import moment from 'moment';
import { browserHistory, withRouter } from 'react-router';
import Gen from 'Utils/gen';
import EmbedSVG from '../core/common/embedSVG';
import {
	BANNER_DISPLAY_SIZE,
	BANNER_PLATFORM,
	BANNER_TYPES,
	TIMER_INFO_EXPERIMENT,
} from 'Constants/constants';
import Modal from '../core/common/modal';
import LocalStorage from 'Utils/localStoreUtils';
import LogUtils from 'Utils/logUtils';
import ClipboardUtils from 'Utils/clipboardUtils';
import DangerousHTML from '../core/common/dangerousHTML';
import { strings } from 'Constants/strings';
import Conditional from '../core/common/conditional';
import ImageUtils from 'Utils/imageUtils';
import noSSR from '../core/common/noSSR';
import EnvUtils from 'Utils/envUtils';
import Analytics from 'Utils/analytics';
import InputFieldValidated from '../common/inputFieldValidated';

const BannerWrapper = styled.div`
	display: flex;
	flex: 1;
	width: 100%;
	height: 100%;
`;

const BannerSection = styled.div`
	overflow: hidden;
	display: flex;
	flex: 1;
`;

const BannerInfoContent = styled.div`
	display: flex;
	flex: 1.3;
	flex-direction: column;
	justify-content: center;
	background: #fff;
	margin: ${props => (props.fullWidth ? '6em 25em 6em 6em' : '7.5em 4em')};
`;

const BannerDisplayContent = styled.div`
	display: flex;
	flex: ${props => (props.fullWidth ? 1.3 : 1)};
	background: ${props => {
		if (props.background && props.background.gradient) {
			const { direction, stops } = props.background.gradient;
			return `linear-gradient(${direction}, ${[...stops]})`;
		}
		return '#8a92f2';
	}};
`;

const BannerDisplayImage = styled.img`
	width: 100%;
	height: 100%;
	object-fit: cover;
	object-position: 38%;
`;

const DescriptionSection = styled.div`
	display: flex;
	flex-direction: column;
	width: 85%;
`;

const ActionSection = styled.div`
	display: flex;
	flex-direction: column;
	width: 70%;
`;

const SecondaryButton = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 2.5em 9em;
	border: ${props =>
		props.isCouponCode ? '1px dashed #545454' : '1px solid #545454'};
	margin-bottom: 3.3em;
`;

const PopupInput = styled.div`
	font-size: 1.4em;
	margin-bottom: 2em;
	border-bottom: 1px solid #9a9a9a;
`;

const PrimaryButton = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	padding: 2.5em 1em;
	cursor: pointer;
	background-image: linear-gradient(76deg, #fd6280, #ec1943);
`;

const Title = styled.span`
	font-size: 4.2em;
	color: #545454;
	font-family: Graphik;
	line-height: 1.16;
	font-weight: 600;
	padding-bottom: 0.8em;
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
	top: ${props => (props.fullWidth ? '2.65em' : '1.65em')};
	cursor: pointer;
`;

const TermsAndCondition = styled.span`
	font-size: 1.2em;
	font-family: Graphik;
	color: '#545454';
	line-height: 1.25;
	font-weight: normal;
	margin-top: 1em;
`;

const TimerContainer = styled.div`
	display: flex;
	flex: 1;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	font-size: ${props => (props.fullWidth ? '1.7em' : '1.2em')};
`;

class TimerPopup extends React.PureComponent {
	static propTypes = {
		location: PropTypes.object,
		city: PropTypes.object,
		params: PropTypes.object,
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

	componentDidMount() {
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
	}

	componentDidUpdate(prevProps) {
		const { location, city, params } = this.props;
		if (prevProps.location !== location || prevProps.city !== city) {
			this.bannerInfo = Gen.getBannerInfo(location, city, params);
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

	getBannerDescriptionHTML = (title, desc) => (
		<DescriptionSection>
			{title ? (
				<Title className='block notranslate'>{title}</Title>
			) : null}
			{desc ? (
				<DangerousHTML
					className={'description'}
					html={`${desc.replace(/\r\n/g, '<br>')}`}
				/>
			) : null}
		</DescriptionSection>
	);

	getActionSection = () => {
		const {
			actionPrimary,
			type,
			c: code,
			tnc,
			actionSecondary,
			formHint,
		} = this.bannerInfo;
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
								this.handlePrimaryBannerActionClick(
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
			case BANNER_TYPES.ACTION:
				return (
					<ActionSection>
						{actionSecondary ? (
							<SecondaryButton className='notranslate block'>
								<Text className='block'>
									{actionSecondary.text}
								</Text>
							</SecondaryButton>
						) : null}
						<PrimaryButton
							onClick={() =>
								this.handlePrimaryBannerActionClick()
							}
						>
							<Text actionable className='block'>
								{actionText}
							</Text>
						</PrimaryButton>
					</ActionSection>
				);
			case BANNER_TYPES.FORM: {
				return (
					<ActionSection>
						<PopupInput className='input-field-wrapper'>
							<div className='field-wrapper'>
								<InputFieldValidated
									className={'form-popup'}
									type={'text'}
									label={formHint}
								/>
							</div>
						</PopupInput>
						<PrimaryButton
							onClick={() =>
								this.handlePrimaryBannerActionClick()
							}
						>
							<Text actionable className='block'>
								{actionText}
							</Text>
						</PrimaryButton>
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
							onClick={() =>
								this.handlePrimaryBannerActionClick()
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
				<Text actionable className='block' offerInfoText>
					OFFER ENDS IN
				</Text>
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

	getDesktopPopup = () => {
		const {
			t: title,
			desc,
			c: code,
			d: expiryTime,
			displayType,
			background,
			type,
		} = this.bannerInfo;
		const fullWidth = displayType === BANNER_DISPLAY_SIZE.FULL;
		const { timeRemaining: time } = this.state;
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
				open={this.state.openModal}
				containerClassName='timer-desktop-modal-container'
				contentClassName={`timer-desktop-modal-content ${
					displayType === BANNER_DISPLAY_SIZE.FULL
						? 'full-width-banner'
						: ''
				}`}
				onRequestClose={this.onModalClose}
			>
				<BannerWrapper>
					{this.getCloseIconHTML(displayType)}
					<BannerSection>
						<BannerDisplayContent
							fullWidth={fullWidth}
							background={background}
						>
							{expiryTime && this.getTimerHTML(time)}
							{background && background.url ? (
								<BannerDisplayImage
									src={ImageUtils.getImgixCompressedImageUrl(
										background.url,
									)}
									alt='Free Tour Image'
								/>
							) : null}
						</BannerDisplayContent>
						<BannerInfoContent fullWidth={fullWidth}>
							{this.getBannerDescriptionHTML(title, description)}
							{this.getActionSection(code)}
						</BannerInfoContent>
					</BannerSection>
				</BannerWrapper>
			</Modal>
		);
	};

	handlePrimaryBannerActionClick = action => {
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

	handleSecondaryBannerActionClick = action => {
		switch (action) {
			case 'COPY': {
				const { c: code } = this.bannerInfo;
				ClipboardUtils.copyTextToClipboard(code, 'Coupon code copied!');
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
		if (EnvUtils.isServer()) {
			return null;
		}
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
			platform === BANNER_PLATFORM.MOBILE
		) {
			return null;
		}
		if (expiryTime && (!time || isNegativeTime)) {
			return null;
		}
		return this.getDesktopPopup();
	}
}

export default noSSR(withRouter(TimerPopup));
