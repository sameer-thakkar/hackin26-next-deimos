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
import { getImgixCompressedImageUrl } from 'Utils/imageUtils';
import { isServer } from 'Utils/envUtils';
import { trackEvent } from 'Utils/analytics';
import InputFieldValidated from '../common/inputFieldValidated';
import { CancelIconSvg } from 'Assets/svg/feedPage';
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';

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
	flex: 1;
	flex-direction: column;
	justify-content: center;
	padding: ${props => {
		const { fullWidth, isInformationTypeBanner } = props;
		if (fullWidth) return '6em 25em 6em 6em';
		else if (isInformationTypeBanner) return '2.4em';
		return '0 3.3em 0 2.4em';
	}};
	background: ${props => {
		const { background } = props;
		if (background && background.color) {
			return background.color;
		}
		return `${colors.WHITE}`;
	}};
`;

const BannerDisplayContent = styled.div`
	display: flex;
	flex: ${props => (props.fullWidth ? 1.3 : 1)};
	background: ${props => {
		const { background } = props;
		if (background && background.gradient) {
			const { direction, stops } = background.gradient;
			return `linear-gradient(${direction}, ${[...stops]})`;
		}
		if (background && background.color) {
			return background.color;
		}
		return `${colors.GREY['22']}`;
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
	width: 100%;
	align-items: ${props => {
		const { isInformationTypeBanner } = props;
		return isInformationTypeBanner ? 'center' : 'normal';
	}};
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
	cursor: pointer;
	height: 4.8em;
	border-radius: 0.4em;
	background: ${colors.PURPS};
`;

const Title = styled.span`
	font-size: 2.4em;
	color: ${colors.GREY['44']};
	font-family: ${fonts.GRAPHIK};
	line-height: 1.3333333333;
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	padding-bottom: 0.5em;
`;

const Text = styled.span`
	font-size: 1.6em;
	font-family: ${fonts.AVENIR};
	color: ${colors.WHITE};
	line-height: 1;
	font-weight: ${fonts.FONT_WEIGHT.NORMAL};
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
	font-family: ${fonts.AVENIR};
	color: ${colors.GREY['88']};
	line-height: 1.25;
	font-weight: normal;
	margin-top: 0.6666666667em;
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
	};

	state = {
		timeRemaining: false,
		isNegativeTime: true,
		openModal: false,
	};

	componentDidMount() {
		const { shouldNotUseAnalytics, bannerInfo } = this.props;
		const { isValid, openModal, d: timeRemaining, type } = bannerInfo;

		if (type === BANNER_TYPES.COUPON && !shouldNotUseAnalytics) {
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

	componentWillUnmount = () => {
		this.clearTimer();
	};

	onModalClose = (fromCTA = false) => {
		const { shouldNotUseAnalytics, onPopUpClose } = this.props;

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
		if (!shouldNotUseAnalytics) {
			this.sendAnalyticsEvent('Popup Closed');
		}
		this.clearTimer();
		if (onPopUpClose) {
			onPopUpClose(fromCTA);
		}
	};

	getCloseIconHTML = displayType => (
		<CloseModal
			className='close-modal'
			onClick={() => this.onModalClose()}
			fullWidth={displayType === BANNER_DISPLAY_SIZE.FULL}
		>
			<CancelIconSvg />
		</CloseModal>
	);

	getBannerDescriptionHTML = (title, desc, isInformationTypeBanner) => (
		<DescriptionSection isInformationTypeBanner={isInformationTypeBanner}>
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
		const { actionPrimary, type, tnc, actionSecondary, formHint } =
			this.props.bannerInfo;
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
		switch (type) {
			case BANNER_TYPES.COUPON:
				return (
					<ActionSection>
						<PrimaryButton
							onClick={() =>
								this.handlePrimaryBannerActionClick(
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
			case BANNER_TYPES.INFORMATION:
				return (
					<ActionSection>
						<PrimaryButton
							onClick={() =>
								this.handlePrimaryBannerActionClick(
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
								this.handlePrimaryBannerActionClick(
									type,
									actionPrimary?.action,
								)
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
								this.handlePrimaryBannerActionClick(
									type,
									actionPrimary?.action,
								)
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
						<PrimaryButton
							onClick={() =>
								this.handlePrimaryBannerActionClick(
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
		}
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
			size,
		} = this.props.bannerInfo;
		const fullWidth = displayType === BANNER_DISPLAY_SIZE.FULL;
		const isInformationTypeBanner = type === BANNER_TYPES.INFORMATION;
		const { timeRemaining: time } = this.state;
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
		if (size) {
			const [popupWidth, popupHeight] = size?.split('*') || [];
			dimensionsStyle = {
				width: `${popupWidth}px`,
				height: `${popupHeight}px`,
			};
		}
		return (
			<Modal
				open={this.state.openModal}
				containerClassName='timer-desktop-modal-container'
				contentClassName={`timer-desktop-modal-content ${
					displayType === BANNER_DISPLAY_SIZE.FULL
						? 'full-width-banner'
						: ''
				}`}
				dimensionsStyle={dimensionsStyle}
				onRequestClose={this.onModalClose}
			>
				<BannerWrapper>
					{this.getCloseIconHTML(displayType)}
					<BannerSection>
						<Conditional if={!isInformationTypeBanner}>
							<BannerDisplayContent
								fullWidth={fullWidth}
								background={background}
							>
								{expiryTime && this.getTimerHTML(time)}
								{background && background.url ? (
									<BannerDisplayImage
										src={getImgixCompressedImageUrl(
											background.url,
										)}
										alt='Free Tour Image'
									/>
								) : null}
							</BannerDisplayContent>
						</Conditional>
						<BannerInfoContent
							fullWidth={fullWidth}
							background={background}
							isInformationTypeBanner={isInformationTypeBanner}
						>
							{this.getBannerDescriptionHTML(
								bannerTittle,
								description,
								isInformationTypeBanner,
							)}
							{this.getActionSection()}
						</BannerInfoContent>
					</BannerSection>
				</BannerWrapper>
			</Modal>
		);
	};

	handlePrimaryBannerActionClick = (type, action) => {
		const { shouldNotUseAnalytics, bannerInfo, onCTAClicked } = this.props;

		if (!shouldNotUseAnalytics) {
			trackEvent({
				eventName: 'Bi-link Popup Primary Button Clicked',
			});
		}

		switch (type) {
			case BANNER_TYPES.INFORMATION:
				this.onModalClose();
				break;
			case BANNER_TYPES.APPLY_COUPON:
				onCTAClicked?.();
				this.onModalClose(true);
				break;
			case BANNER_TYPES.COUPON:
			case undefined:
				const { c: code } = bannerInfo;
				copyTextToClipboard(code, 'Coupon code copied!');
				if (!shouldNotUseAnalytics) {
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

	handleSecondaryBannerActionClick = action => {
		switch (action) {
			case 'COPY':
			case undefined: {
				const { c: code } = this.props.bannerInfo;
				copyTextToClipboard(code, 'Coupon code copied!');
				this.onModalClose();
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
		if (isServer()) {
			return null;
		}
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

export default TimerPopup;
