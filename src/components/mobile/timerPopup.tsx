import React, { useEffect, useRef, useState } from 'react';
import Router from 'next/router';
import type { Duration } from 'dayjs/plugin/duration';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import { UrlObject } from 'url';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { CancelIconSvg } from 'Assets/svg/feedPage/CancelIconSvg';

import { trackEvent } from 'Utils/analytics';
import { copyTextToClipboard } from 'Utils/clipboardUtils';
import dayjs from 'Utils/dayjsUtil';
import { makeTwoDigit } from 'Utils/gen';
import { read, write } from 'Utils/localStorageUtils';
import { log } from 'Utils/logUtils';

import {
	BANNER_DISPLAY_SIZE,
	BANNER_PLATFORM,
	BANNER_TYPES,
	TIMER_INFO_EXPERIMENT,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

import Conditional from '../common/conditional';
import DangerousHTML from '../common/dangerousHTML';
import Modal from '../common/modal';

const BannerWrapper = styled.div`
	display: flex;
	flex: 1;
	margin: 0.5rem 1.5rem 1.5rem;
	height: 100%;
`;

const BannerSection = styled.div`
	overflow: hidden;
	display: flex;
	flex: 1;
`;

const BannerInfoContent = styled.div<{ background?: { color?: string } }>`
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
	margin: 0;
`;

const PopupHandle = styled.span`
	position: relative;
	width: 2rem;
	height: 0.25rem;
	background-color: ${COLORS.GRAY.G6};
	z-index: 10000;
	left: 50%;
	transform: translateX(-50%);
	border-radius: 50px;
	margin-bottom: 1rem;
`;

const DescriptionSection = styled.div`
	display: flex;
	flex-direction: column;

	.description {
		margin: 1rem 0 3rem;
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
	}
`;

const ActionSection = styled.div`
	display: flex;
	flex-direction: column;
	width: 100%;
`;

const SecondaryButton = styled.div<{ isCouponCode?: boolean }>`
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 0.9375rem 5.625rem;
	border: ${props =>
		props.isCouponCode ? '1px dashed #444444' : '1px solid #444444'};
	margin-bottom: 0.75rem;
	border-radius: 0.5rem;
	height: 2.75rem;
`;

const PrimaryButton = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	padding: 1rem 5.625rem;
	cursor: pointer;
	background: ${colors.BRAND_COLORS.PURPS};
	color: ${colors.BRAND_COLORS.WHITE};
	border-radius: 0.5rem;
	height: 2.75rem;
`;

const Title = styled.span`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
	padding-bottom: 1.25rem;
	width: calc(100% - 1.5625rem);
`;

const Text = styled.span`
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	text-align: center;
`;

const CloseModal = styled.div`
	width: 1.875rem;
	height: 1.875rem;
	position: absolute;
	right: 1.5rem;
	top: 1.5rem;
	cursor: pointer;
	background-color: ${COLORS.GRAY.G8};
	border-radius: 0.25rem;

	display: flex;
	justify-content: center;
	align-items: center;

	svg {
		position: relative;
		height: 0.625rem;
		width: 0.625rem;
		stroke: #666666;
		stroke-width: 1px;
	}
`;

const TermsAndCondition = styled.span`
	font-size: 0.75rem;
	font-family: ${fonts.HALYARD.DISPLAY};
	color: #545454;
	line-height: 1.3;
	font-weight: normal;
	margin-top: 0.625rem;
`;

const TimerSection = styled.div`
	display: flex;
	align-items: center;
	justify-content: start;

	.item,
	.partition {
		display: flex;
		flex-direction: column;

		span {
			${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_REGULAR)}
		}
	}

	.partition {
		margin: -0.375rem 0.5rem 0;
	}
`;

const TimerMobilePopupWrapper = styled.div`
	.timer-mobile-modal-container {
		align-items: flex-end !important;
		background-color: rgba(0, 0, 0, 0.8) !important;
		z-index: 99999999 !important;
		&.information-banner-modal {
			align-items: center !important;
			padding: 1.5rem;
		}
		.timer-mobile-modal-content {
			border-top-left-radius: 12px;
			border-top-right-radius: 12px;
			min-width: auto;
			min-height: auto !important;
			width: 100%;
			overflow: inherit !important;
			&.full-width-banner {
				width: 97%;
				height: 97%;
			}
		}
	}
`;

type Props = {
	bannerInfo: {
		t: string;
		desc?: string;
		c: string;
		d: number;
		displayType?: any;
		background?: any;
		type?: any;
		tnc?: string;
		actionPrimary?: any;
		isValid: boolean;
		openModal?: boolean;
		platform?: any;
	};
	showTimerPopUp?: boolean;
	shouldNotUseAnalytics?: boolean;
	onPopUpClose?: (fromCTA: boolean) => void;
	onCTAClicked?: () => void;
	setShowTimerPopUp: (showTimerPopup: boolean) => void;
};

const TimerPopup = ({
	bannerInfo,
	showTimerPopUp,
	setShowTimerPopUp,
	onPopUpClose,
	onCTAClicked,
	shouldNotUseAnalytics,
}: Props) => {
	const [timeRemaining, setTimeRemaining] = useState<Duration>();
	const [isNegativeTime, setIsNegativeTime] = useState(true);
	const [isModalOpen, setIsModalOpen] = useState(false);

	const [timer, setTimer] = useState<NodeJS.Timer>();

	const popUpWasShown = useRef<boolean>(false);

	const {
		t: title,
		desc,
		c: code,
		d: expiryTime,
		displayType,
		background,
		type,
		tnc,
		actionPrimary,
		isValid,
		openModal,
		platform,
	} = bannerInfo;

	useEffect(() => {
		// @ts-expect-error TS(2322): Type 'boolean | undefined' is not assignable to ty... Remove this comment to see the full error message
		popUpWasShown.current = showTimerPopUp;
		if (type === BANNER_TYPES.COUPON && !shouldNotUseAnalytics) {
			sendAnalyticsEvent('Popup Viewed');
		}
		if (openModal && isValid) {
			setIsModalOpen(true);
			if (expiryTime) {
				startTimer();
			}
		}

		return () => {
			clearTimer();
		};
	}, []);

	useEffect(() => {
		if (popUpWasShown.current !== showTimerPopUp && showTimerPopUp) {
			if (isValid) {
				if (expiryTime) {
					startTimer();
				}
			}
		}
		// @ts-expect-error TS(2322): Type 'boolean | undefined' is not assignable to ty... Remove this comment to see the full error message
		popUpWasShown.current = showTimerPopUp && showTimerPopUp;
	}, [showTimerPopUp]);

	const onModalClose = (fromCTA = false) => {
		setIsModalOpen(false);

		try {
			const storeValue = read(TIMER_INFO_EXPERIMENT);
			storeValue.openModal = false;
			write(TIMER_INFO_EXPERIMENT, storeValue);
		} catch (e) {
			log(e);
		}
		setShowTimerPopUp(false);

		if (!shouldNotUseAnalytics) {
			sendAnalyticsEvent('Popup Closed');
		}
		clearTimer();
		onPopUpClose?.(fromCTA);
	};

	const getCloseIconHTML = (isInformationTypeBanner: boolean) => (
		<CloseModal
			className={`close-modal ${
				isInformationTypeBanner ? 'informational-banner-close-icon' : ''
			}`}
			onClick={() => onModalClose()}
		>
			<CancelIconSvg />
		</CloseModal>
	);

	const getBannerDescriptionHTML = (
		title: string,
		desc: string,
		expiryTime: any,
		time: any,
	) => (
		<DescriptionSection>
			{title ? (
				<Title className='block notranslate'>{title}</Title>
			) : null}
			{expiryTime && getTimerHTML(time)}
			{desc ? (
				<DangerousHTML
					className={'description'}
					html={`${desc.replace(/\r\n/g, '<br>')}`}
				/>
			) : null}
		</DescriptionSection>
	);

	const getActionSection = () => {
		let actionText: string;
		if (actionPrimary) {
			actionText =
				actionPrimary.text === 'COPY'
					? strings.FREE_TOUR_CONTENT.POPUP_COPY
					: actionPrimary.text;
		}
		// @ts-expect-error TS(2454): Variable 'actionText' is used before being assigne... Remove this comment to see the full error message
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
					<SecondaryButton
						isCouponCode={true}
						className='notranslate'
					>
						<Text className='block'>{code}</Text>
					</SecondaryButton>
				</Conditional>
				<PrimaryButton
					onClick={() =>
						handlePrimaryBannerClick(type, actionPrimary?.action)
					}
				>
					<Text className='block'>{actionText}</Text>
				</PrimaryButton>

				<Conditional if={tnc}>
					<TermsAndCondition className='block'>{`* ${tnc}`}</TermsAndCondition>
				</Conditional>
			</ActionSection>
		);
	};

	const getTimerHTML = (time: {
		days: () => number;
		hours: () => any;
		minutes: () => any;
		seconds: () => any;
	}) => {
		// Create some utility function for this.
		const days = makeTwoDigit(time.days());
		const hours = makeTwoDigit(time.hours());
		const minutes = makeTwoDigit(time.minutes());
		const seconds = makeTwoDigit(time.seconds());
		return (
			<TimerSection className={time.days() > 0 ? 'with-days' : ''}>
				<Conditional if={time.days() > 0}>
					<div className='item'>
						<span>{days}</span>
					</div>
					<div className='partition'>
						<span>:</span>
					</div>
				</Conditional>
				<div className='item'>
					<span>{hours}</span>
				</div>
				<div className='partition'>
					<span>:</span>
				</div>
				<div className='item'>
					<span>{minutes}</span>
				</div>
				<div className='partition'>
					<span>:</span>
				</div>
				<div className='item'>
					<span>{seconds}</span>
				</div>
			</TimerSection>
		);
	};

	const getMobilePopup = () => {
		const isInformationTypeBanner = type === BANNER_TYPES.INFORMATION;
		let fallBackDescriptionBasedOnType = '';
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
		let dimensionsStyle: { backgroundColor: any };
		if (background && background.color) {
			dimensionsStyle = {
				backgroundColor: background.color,
			};
		}
		return (
			<TimerMobilePopupWrapper>
				<Modal
					open={isModalOpen || showTimerPopUp}
					containerClassName={`timer-mobile-modal-container ${
						isInformationTypeBanner
							? 'information-banner-modal'
							: ''
					}`}
					contentClassName={`timer-mobile-modal-content ${
						displayType === BANNER_DISPLAY_SIZE.FULL
							? 'full-width-banner'
							: ''
					}`}
					// @ts-expect-error TS(2769): No overload matches this call.
					dimensionsStyle={dimensionsStyle}
					onRequestClose={onModalClose}
				>
					<BannerWrapper>
						{getCloseIconHTML(isInformationTypeBanner)}
						<BannerSection>
							<BannerInfoContent background={background}>
								<PopupHandle />
								{getBannerDescriptionHTML(
									title,
									description,
									expiryTime,
									timeRemaining,
								)}
								{getActionSection()}
							</BannerInfoContent>
						</BannerSection>
					</BannerWrapper>
				</Modal>
			</TimerMobilePopupWrapper>
		);
	};

	const handlePrimaryBannerClick = (
		type: any,
		action: string | UrlObject,
	) => {
		if (!shouldNotUseAnalytics) {
			trackEvent({
				eventName: 'Bi-link Popup Primary Button Clicked',
			});
		}

		switch (type) {
			case BANNER_TYPES.INFORMATION:
				onModalClose();
				break;
			case BANNER_TYPES.APPLY_COUPON:
				onCTAClicked?.();
				onModalClose(true);
				break;
			case BANNER_TYPES.COUPON:
			case undefined:
				copyTextToClipboard(code, 'Coupon code copied!');
				if (!shouldNotUseAnalytics) {
					sendAnalyticsEvent('Popup Coupon Copied');
				}
				onModalClose();
				break;
			case BANNER_TYPES.ACTION:
			default:
				if (action) Router.push(action);
				onModalClose();
				break;
		}
	};

	const clearTimer = () => clearInterval(timer);

	const checkTimeRemaining = (duration: number) => {
		const durationLeft = duration - dayjs(new Date()).valueOf();
		const timeRemaining = dayjs.duration(durationLeft);
		if (durationLeft < 0) {
			clearTimer();
			setIsNegativeTime(true);
			onModalClose();
		} else {
			setTimeRemaining(timeRemaining);
			setIsNegativeTime(false);
		}
	};

	const startTimer = () => {
		checkTimeRemaining(expiryTime);
		setTimer(
			setInterval(() => {
				checkTimeRemaining(expiryTime);
			}, 1000),
		);
	};

	const sendAnalyticsEvent = (eventName: string) => {
		trackEvent({
			eventName,
			code,
		});
	};

	if (
		!isValid ||
		displayType === BANNER_DISPLAY_SIZE.BOTTOM ||
		displayType === BANNER_DISPLAY_SIZE.TOP ||
		platform === BANNER_PLATFORM.DESKTOP
	) {
		return null;
	}
	if (expiryTime && (!timeRemaining || isNegativeTime)) {
		return null;
	}

	return getMobilePopup();
};

export default TimerPopup;
