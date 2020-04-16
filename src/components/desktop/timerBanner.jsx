import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import Router from 'next/router';
import moment from 'moment';
import Gen from 'Utils/gen';
import EmbedSVG from '../core/common/embedSVG';
import ClipboardUtils from 'Utils/clipboardUtils';
import { strings } from 'Constants/strings';
import {
	BANNER_PLATFORM,
	BANNER_POSITION,
	BANNER_TYPES,
} from 'Constants/constants';
import DangerousHTML from '../core/common/dangerousHTML';
import EnvUtils from 'Utils/envUtils';
import { doesLocationIncludeString } from 'Utils/urlUtils';

const BannerWrapper = styled.div`
	background-color: #000;
	width: 100%;
	position: fixed;
	display: flex;
	justify-content: center;
	z-index: 998;
	cursor: pointer;
	top: ${props => (props.position === BANNER_POSITION.TOP ? 0 : 'auto')}
	bottom: ${props => (props.position === BANNER_POSITION.BOTTOM ? 0 : 'auto')}
`;

const BannerContent = styled.div`
	width: 120em;
	margin: auto;
	display: flex;
`;

const TimerSection = styled.div`
	padding: 1.5em 0;
`;

const DescriptionSection = styled.div`
	display : flex;
	flex: ${props => (props.isSecondaryButtonAvailable ? 1 : 1.5)}
	flex-direction: column;
	justify-content: flex-start;
	padding: 1.5em 0;
`;

const ActionSection = styled.div`
	display: flex;
	flex: 1;
	justify-content: flex-end;
	padding: 1.5em 0;
`;

const Title = styled.span`
	font-size: 2.7em;
	color: #fff;
	font-family: Graphik;
	line-height: 1.29;
	font-weight: 600;
`;

const SecondaryButton = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 1em 6em;
	width: ${props => (props.isFreeTour ? '40%' : 'auto')};
	border: ${props =>
		props.isCouponCode ? '1px dashed #fff' : '1px solid #fff'};
	margin-right: 1em;
`;

const PrimaryButton = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 1em 4em;
	width: ${props => (props.isFreeTour ? '40%' : 'auto')};
	background-image: linear-gradient(76deg, #fd6280, #ec1943);
`;

const Text = styled.span`
	font-size: 2em;
	color: #fff;
	line-height: 1.3;
	font-family: Graphik;
	font-weight: 500;
	letter-spacing: normal;
`;

const Partition = styled.div`
	width: 0;
	border-right: ${props => (props.show ? '1px solid #fff' : 'none')};
	margin: ${props => (props.show ? '0 4em' : '0')};
`;

class TimerBanner extends React.PureComponent {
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
			isModelOpen: true,
		};
		const { location, city, params } = this.props;
		this.bannerInfo = Gen.getBannerInfo(location, city, params);
		this.closeIconSVG = require('Static/svg/feed-page.svg');
	}

	componentDidMount() {
		if (this.bannerInfo.isValid && this.bannerInfo.d) {
			this.startTimer();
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

	onBannerClose = () => {
		this.setState({
			isModelOpen: false,
		});
	};

	getCloseIconHTML = () => (
		<div className='close-banner' onClick={this.onBannerClose}>
			<EmbedSVG path={this.closeIconSVG} symbolID={'cancel-icon'} />
		</div>
	);

	getActionSection = () => {
		const {
			actionPrimary,
			type,
			c: code,
			actionSecondary,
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
							isFreeTour
							className='notranslate block'
						>
							<Text className='block'>{code}</Text>
						</SecondaryButton>
						<PrimaryButton
							isFreeTour
							onClick={() =>
								this.handlePrimaryBannerClick(
									actionPrimary.action,
								)
							}
						>
							<Text className='block'>{actionText}</Text>
						</PrimaryButton>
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
							onClick={() => this.handlePrimaryBannerClick()}
						>
							<Text className='block'>{actionText}</Text>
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
								<Text className='block'>
									{actionSecondary.text}
								</Text>
							</SecondaryButton>
						) : null}
						<PrimaryButton
							onClick={() => this.handlePrimaryBannerClick()}
						>
							<Text className='block'>{actionText}</Text>
						</PrimaryButton>
					</ActionSection>
				);
		}
	};

	getTimerHTML = time => {
		const days = time && Gen.makeTwoDigit(time.days());
		const hours = time && Gen.makeTwoDigit(time.hours());
		const minutes = time && Gen.makeTwoDigit(time.minutes());
		const seconds = time && Gen.makeTwoDigit(time.seconds());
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
			this.timeRemaining(this.bannerInfo.d);
		}, 1000);
	};

	clearTimer = () => {
		window.clearInterval(this.timer);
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
				Router.push(action);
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
				Router.push(action);
		}
	};

	shouldHideBanner = () => {
		const { location } = this.props;
		return (
			doesLocationIncludeString('svg-variant', location) ||
			doesLocationIncludeString('seatmap-variant', location)
		);
	};

	render() {
		if (EnvUtils.isServer() || this.shouldHideBanner()) {
			return null;
		}
		const { onClose, isValid, platform } = this.bannerInfo;
		// Don't want the banner if position is set to NONE or bannerInfo is invalid.
		if (
			onClose === BANNER_POSITION.NONE ||
			!isValid ||
			platform === BANNER_PLATFORM.MOBILE
		) {
			return null;
		}
		const { d: expiryTime } = this.bannerInfo;
		const { timeRemaining: time, isNegativeTime, isModelOpen } = this.state;
		// Don't want to show this as the expiry for the code is already passed.
		if ((expiryTime && (!time || isNegativeTime)) || !isModelOpen) {
			return null;
		}
		const {
			t: title,
			desc,
			actionSecondary,
			type,
			c: code,
			isBannerSticky = false,
		} = this.bannerInfo;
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
				position={onClose || BANNER_POSITION.BOTTOM}
			>
				<BannerContent>
					{expiryTime ? this.getTimerHTML(time) : null}
					{this.getPartition(expiryTime)}
					<DescriptionSection
						isSecondaryButtonAvailable={!!actionSecondary}
					>
						{title ? (
							<Title className='block notranslate'>{title}</Title>
						) : null}
						{description ? (
							<DangerousHTML
								className={'description'}
								html={`${description.replace(/\r\n/g, '<br>')}`}
							/>
						) : null}
					</DescriptionSection>
					{this.getActionSection()}
					{!isBannerSticky && this.getCloseIconHTML()}
				</BannerContent>
			</BannerWrapper>
		);
	}
}

export default TimerBanner;
