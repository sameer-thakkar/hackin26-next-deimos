import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import Router from 'next/router';
import moment from 'moment';
import { getFontDetailsByLabel } from '@headout/aer';
import { makeTwoDigit } from 'Utils/gen';
import { getBannerInfo } from 'Utils/biLinkHelperUtils';
import { copyTextToClipboard } from 'Utils/clipboardUtils';
import { strings } from 'Constants/strings';
import {
	BANNER_PLATFORM,
	BANNER_POSITION,
	BANNER_TYPES,
} from 'Constants/constants';
import DangerousHTML from '../common/dangerousHTML';
import { isServer } from 'Utils/envUtils';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';
import { CancelIconSvg } from 'Assets/svg/feedPage';
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const BannerWrapper = styled.div`
	background: ${props =>
		props.lightBanner ? colors.WHITE : colors.GREY['22']};
	width: 100%;
	position: fixed;
	display: flex;
	justify-content: center;
	z-index: 998;
	cursor: pointer;
	top: ${props => (props.position === BANNER_POSITION.TOP ? 0 : 'auto')};
	bottom: ${props =>
		props.position === BANNER_POSITION.BOTTOM ? 0 : 'auto'};
	box-shadow: 0px -2px 3px rgba(50, 50, 50, 0.123);
`;

const BannerContent = styled.div`
	width: 120em;
	margin: auto;
	display: flex;
	justify-content: center;
	align-items: center;
	position: relative;
`;

const BannerContainer = styled.div`
	position: relative;
	width: 100%;
`;

const TimerSection = styled.div`
	margin-left: 8.8em;
`;

const DescriptionSection = styled.div`
	display: flex;
	flex: ${props => (props.isSecondaryButtonAvailable ? 1 : 1.5)};
	flex-direction: column;
	justify-content: flex-start;
	padding: 1.5em 0;
	.description {
		color: ${props =>
			props.lightBanner ? colors.SLATE_BLACK : colors.WHITE};
	}
`;

const ActionSection = styled.div`
	display: flex;
	justify-content: flex-end;
`;

const Title = styled.span`
	font-size: 1.6em;
	color: ${props => (props.lightBanner ? colors.BLACK : colors.WHITE)};
	font-family: ${fonts.GRAPHIK};
	line-height: 1.5;
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
`;

const SecondaryButton = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 1em 6em;
	width: ${props => (props.isFreeTour ? '40%' : 'auto')};
	border: ${props =>
		props.isCouponCode ? '1px dashed #fff' : '1px solid #fff'};
	border-color: ${props => (props.lightBanner ? colors.GREY_DS.G4 : '#fff')};
	margin-right: 1em;
	span {
		color: ${props =>
			props.lightBanner ? colors.SLATE_BLACK : colors.WHITE};
	}
`;

const PrimaryButton = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	height: 4.8em;
	width: ${props => (props.isFreeTour ? '40%' : '20em')};
	background: ${colors.PURPS};
	border-radius: 0.4em;
`;

const ButtonText = styled.span`
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	color: ${colors.WHITE};
`;

const Partition = styled.div`
	width: 0;
	height: 6em;
	border-right: ${props => (props.show ? '1px solid #9F9F9F' : 'none')};
	margin: ${props => (props.show ? '1em 2.4em' : '0')};
`;

class TimerBanner extends React.Component {
	static propTypes = {
		location: PropTypes.object,
		city: PropTypes.object,
		params: PropTypes.object,
	};

	state = {
		timeRemaining: false,
		isNegativeTime: true,
		isModalOpen: true,
		increasedPadding: false,
	};

	componentDidMount() {
		const { isValid, d } = this.props.bannerInfo;
		if (isValid && d) {
			this.startTimer();
		}
	}

	componentDidUpdate() {
		const mainPage = document?.querySelector('.content-main');
		if (mainPage && !this.state.increasedPadding) {
			this.setState(
				{ increasedPadding: true },
				() => (mainPage.style.paddingBottom = '8em'),
			);
		}
	}

	componentWillUnmount = () => {
		this.clearTimer();
	};

	onBannerClose = () => {
		this.setState({
			isModalOpen: false,
		});
		if (this.props.onTimerBannerClose) {
			this.props.onTimerBannerClose();
		}
	};

	getCloseIconHTML = () => (
		<div className='close-banner' onClick={this.onBannerClose}>
			<CancelIconSvg />
		</div>
	);

	getActionSection = () => {
		const {
			actionPrimary,
			type,
			c: code,
			actionSecondary,
		} = this.props.bannerInfo;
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
			case BANNER_TYPES.COUPON:
				return (
					<ActionSection>
						<SecondaryButton
							isCouponCode
							isFreeTour
							className='notranslate'
							lightBanner={this.props.lightBanner}
						>
							<ButtonText className='block'>{code}</ButtonText>
						</SecondaryButton>
						<PrimaryButton
							isFreeTour
							onClick={() =>
								this.handlePrimaryBannerClick(
									type,
									actionPrimary?.action,
								)
							}
						>
							<ButtonText className='block'>
								{actionText}
							</ButtonText>
						</PrimaryButton>
					</ActionSection>
				);
			case BANNER_TYPES.ACTION:
				return (
					<ActionSection>
						{actionSecondary ? (
							<SecondaryButton className='notranslate block'>
								<ButtonText className='block'>
									{actionSecondary.text}
								</ButtonText>
							</SecondaryButton>
						) : null}
						<PrimaryButton
							onClick={() =>
								this.handlePrimaryBannerClick(
									type,
									actionPrimary?.action,
								)
							}
						>
							<ButtonText className='block'>
								{actionText}
							</ButtonText>
						</PrimaryButton>
					</ActionSection>
				);
			default:
				return (
					<ActionSection>
						{actionSecondary ? (
							<SecondaryButton
								isCouponCode
								className='notranslate block'
							>
								<ButtonText className='block'>
									{actionSecondary.text}
								</ButtonText>
							</SecondaryButton>
						) : null}
						<PrimaryButton
							onClick={() => this.handlePrimaryBannerClick()}
						>
							<ButtonText className='block'>
								{actionText}
							</ButtonText>
						</PrimaryButton>
					</ActionSection>
				);
		}
	};

	getTimerHTML = time => {
		const days = time && makeTwoDigit(time.days());
		const hours = time && makeTwoDigit(time.hours());
		const minutes = time && makeTwoDigit(time.minutes());
		const seconds = time && makeTwoDigit(time.seconds());
		return (
			<TimerSection className='time-remaining'>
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
			</TimerSection>
		);
	};

	getPartition = expiryTime => <Partition show={!!expiryTime} />;

	startTimer = () => {
		this.timer = setInterval(() => {
			this.timeRemaining(this.props.bannerInfo.d);
		}, 1000);
	};

	clearTimer = () => {
		clearInterval(this.timer);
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

	bannerInfo = getBannerInfo(
		this.props.location,
		this.props.city,
		this.props.params,
	);

	handlePrimaryBannerClick = (type, action) => {
		const { c: code, isBannerSticky = false } = this.props.bannerInfo;
		switch (type) {
			case BANNER_TYPES.COUPON:
			case undefined:
				copyTextToClipboard(code, 'Coupon code copied!');
				if (!isBannerSticky && !this.props.stayOpenOnCTAClick)
					this.onBannerClose();
				if (this.props.onPrimaryCTAClicked) {
					this.props.onPrimaryCTAClicked();
				}

				break;
			case BANNER_TYPES.ACTION:
			default:
				if (action) Router.push(action);
				if (!isBannerSticky) this.onBannerClose();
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

	shouldHideBanner = () => {
		const { location } = this.props;
		return (
			doesCurrentRouteIncludeString('svg-tours', location) ||
			doesCurrentRouteIncludeString('seatmap-tours', location)
		);
	};

	render() {
		if (isServer() || this.shouldHideBanner()) {
			return null;
		}

		const { bannerInfo, lightBanner } = this.props;
		const {
			onClose,
			isValid,
			platform,
			d: expiryTime,
			t: title,
			desc,
			actionSecondary,
			type,
			c: code,
			isBannerSticky = false,
		} = bannerInfo;

		// Don't want the banner if position is set to NONE or bannerInfo is invalid.
		if (
			onClose === BANNER_POSITION.NONE ||
			!isValid ||
			platform === BANNER_PLATFORM.MOBILE
		) {
			return null;
		}

		const { timeRemaining: time, isNegativeTime, isModalOpen } = this.state;

		// Don't want to show this as the expiry for the code is already passed.
		if ((expiryTime && (!time || isNegativeTime)) || !isModalOpen) {
			return null;
		}

		const description =
			desc ||
			((type === BANNER_TYPES.COUPON || !type) && code
				? `${strings.formatString(
						strings.CPPC_USE_CODE.withoutTitle,
						code,
				  )}. ${strings.CPPC_HURRY_LIMITED_TIME}`
				: '');

		return (
			<BannerWrapper
				className='timer-banner'
				lightBanner={lightBanner}
				position={onClose || BANNER_POSITION.BOTTOM}
			>
				<BannerContainer>
					<BannerContent>
						{expiryTime ? this.getTimerHTML(time) : null}
						{this.getPartition(expiryTime)}
						<DescriptionSection
							isSecondaryButtonAvailable={!!actionSecondary}
							lightBanner={lightBanner}
						>
							{title ? (
								<Title
									className='block notranslate'
									lightBanner={lightBanner}
								>
									{title}
								</Title>
							) : null}
							{description ? (
								<DangerousHTML
									className='description'
									html={`${description.replace(
										/\r\n/g,
										'<br>',
									)}`}
								/>
							) : null}
						</DescriptionSection>
						{this.getActionSection()}
					</BannerContent>
					{!isBannerSticky && this.getCloseIconHTML()}
				</BannerContainer>
			</BannerWrapper>
		);
	}
}

export default TimerBanner;
