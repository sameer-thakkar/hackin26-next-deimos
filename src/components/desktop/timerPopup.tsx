import React, { useEffect, useState } from 'react';
import Router from 'next/router';
import type { Duration } from 'dayjs/plugin/duration';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

import { CancelIconSvg } from 'Assets/svg/feedPage/CancelIconSvg';

import { trackEvent } from 'Utils/analytics';
import { copyTextToClipboard } from 'Utils/clipboardUtils';
import dayjs from 'Utils/dayjsUtil';
import { isServer } from 'Utils/envUtils';
import { makeTwoDigit } from 'Utils/gen';
import { getImgixCompressedImageUrl } from 'Utils/imageUtils';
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

import Conditional from '../common/conditional';
import DangerousHTML from '../common/dangerousHTML';
import InputFieldValidated from '../common/inputFieldValidated';
import Modal from '../common/modal';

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

const BannerInfoContent = styled.div<{
	fullWidth?: boolean;
	isInformationTypeBanner?: boolean;
	background?: { color?: string };
}>`
	display: flex;
	flex: 1;
	flex-direction: column;
	justify-content: center;
	padding: ${({ fullWidth, isInformationTypeBanner }) => {
		if (fullWidth) return '6em 25em 6em 6em';
		else if (isInformationTypeBanner) return '2.4em';
		return '0 3.3em 0 2.4em';
	}};
	background: ${({ background }) => {
		if (background && background.color) {
			return background.color;
		}
		return `${colors.WHITE}`;
	}};
`;

const BannerDisplayContent = styled.div<{
	fullWidth?: boolean;
	background?: {
		gradient?: { direction: string; stops: any[] };
		color?: string;
	};
}>`
	display: flex;
	flex: ${({ fullWidth }) => (fullWidth ? 1.3 : 1)};
	background: ${({ background }) => {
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

const DescriptionSection = styled.div<{ isInformationTypeBanner?: boolean }>`
	display: flex;
	flex-direction: column;
	width: 100%;
	align-items: ${({ isInformationTypeBanner }) =>
		isInformationTypeBanner ? 'center' : 'normal'};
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
	padding: 1.5625rem 5.625rem;
	border: ${({ isCouponCode }) =>
		isCouponCode ? '1px dashed #545454' : '1px solid #545454'};
	margin-bottom: 2.0625rem;
`;

const PopupInput = styled.div`
	font-size: 0.875rem;
	margin-bottom: 1.25rem;
	border-bottom: 1px solid #9a9a9a;
`;

const PrimaryButton = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	cursor: pointer;
	height: 3rem;
	border-radius: 0.25rem;
	background: ${colors.PURPS};
`;

const Title = styled.span`
	font-size: 1.5rem;
	color: ${colors.GREY['44']};
	font-family: ${fonts.GRAPHIK};
	line-height: 1.3333333333;
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	padding-bottom: 0.3125rem;
`;

const Text = styled.span`
	font-size: 1rem;
	font-family: ${fonts.AVENIR};
	color: ${colors.WHITE};
	line-height: 1;
	font-weight: ${fonts.FONT_WEIGHT.NORMAL};
`;

const CloseModal = styled.div<{ fullWidth?: boolean }>`
	width: ${({ fullWidth }) => (fullWidth ? '2.5rem' : '1.25rem')};
	height: ${({ fullWidth }) => (fullWidth ? '2.5rem' : '1.25rem')};
	position: absolute;
	right: ${({ fullWidth }) => (fullWidth ? '1.6563rem' : '1.0313rem')};
	top: ${({ fullWidth }) => (fullWidth ? '1.6563rem' : '1.0313rem')};
	cursor: pointer;
`;

const TermsAndCondition = styled.span`
	font-size: 0.75rem;
	font-family: ${fonts.AVENIR};
	color: ${colors.GREY['88']};
	line-height: 1.25;
	font-weight: normal;
	margin-top: 0.4167rem;
`;

const TimerContainer = styled.div<{ fullWidth?: boolean }>`
	display: flex;
	flex: 1;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	font-size: ${({ fullWidth }) => (fullWidth ? '1.0625rem' : '0.625rem')};
`;

const TimerDesktopModalContainerWrapper = styled.div`
	.timer-desktop-modal-container {
		background-color: rgba(0, 0, 0, 0.8) !important;
		.timer-desktop-modal-content {
			min-width: auto;
			min-height: auto;
			width: 50rem;
			height: 31.25rem;
			&.full-width-banner {
				width: 97%;
				height: 97%;
			}
			.close-modal {
				svg {
					stroke: @charcoal;
					stroke-width: 0;
					height: 1rem;
					width: 1rem;
				}
			}

			.description {
				font-family: @font-family;
				font-weight: 400;
				line-height: 1.625;
				color: @gray-44;
				margin-bottom: 1.25rem;
				font-size: 1rem;
			}

			.time-counter {
				display: flex;
				align-items: center;
				justify-content: center;
				align-content: center;
				margin-top: 1.5rem;
				&.with-days {
					.item {
						.box {
							span {
								font-size: 2rem;
								line-height: 1;
							}
						}
						.desc {
							span {
								font-size: 0.75rem;
								line-height: 1;
							}
						}
					}
				}
				.item {
					display: flex;
					flex-direction: column;
					.box {
						font-weight: normal;
						text-align: center;
						color: ${COLORS.BRAND_COLORS.WHITE};
						span {
							font-size: 2.375rem;
							line-height: 1;
						}
					}
					.desc {
						font-weight: 300;
						text-align: left;
						color: ${COLORS.BRAND_COLORS.WHITE};
						display: flex;
						align-items: center;
						justify-content: center;
						margin-top: 0.125rem;
						span {
							font-size: 0.75rem;
							line-height: 1;
						}
					}
				}
				.partition {
					display: flex;
					font-weight: normal;
					text-align: center;
					color: ${COLORS.BRAND_COLORS.WHITE};
					flex-direction: column;
					margin: 0 0.5rem;
					span {
						font-size: 2.375rem;
						line-height: 1;
						margin-top: -0.375rem;
					}
				}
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
		background?: {
			gradient?: { direction: string; stops: any[] };
			color?: string;
			url?: string;
		};
		type?: any;
		tnc?: string;
		actionPrimary?: any;
		actionSecondary?: any;
		isValid: boolean;
		openModal?: boolean;
		platform?: any;
		formHint?: string;
		size?: string;
	};
	shouldNotUseAnalytics?: boolean;
	onPopUpClose?: (fromCTA: boolean) => void;
	onCTAClicked?: () => void;
};

const TimerPopup = ({
	bannerInfo,
	onPopUpClose,
	onCTAClicked,
	shouldNotUseAnalytics,
}: Props) => {
	const [timeRemaining, setTimeRemaining] = useState<Duration>();
	const [isNegativeTime, setIsNegativeTime] = useState(true);
	const [isModalOpen, setIsModalOpen] = useState(false);

	const [timer, setTimer] = useState<NodeJS.Timer>();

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
		actionSecondary,
		isValid,
		openModal,
		formHint,
		platform,
		size,
	} = bannerInfo;

	useEffect(() => {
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

	const onModalClose = (fromCTA = false) => {
		setIsModalOpen(false);

		try {
			const storeValue = read(TIMER_INFO_EXPERIMENT);
			storeValue.openModal = false;
			write(TIMER_INFO_EXPERIMENT, storeValue);
		} catch (e) {
			log(e);
		}
		if (!shouldNotUseAnalytics) {
			sendAnalyticsEvent('Popup Closed');
		}
		clearTimer();
		onPopUpClose?.(fromCTA);
	};

	const getCloseIconHTML = (displayType: string) => (
		<CloseModal
			className='close-modal'
			onClick={() => onModalClose()}
			fullWidth={displayType === BANNER_DISPLAY_SIZE.FULL}
		>
			<CancelIconSvg />
		</CloseModal>
	);

	const getBannerDescriptionHTML = (
		title: any,
		desc: any,
		isInformationTypeBanner: any,
	) => (
		<DescriptionSection isInformationTypeBanner={isInformationTypeBanner}>
			<Conditional if={title}>
				<Title className='block notranslate'>{title}</Title>
			</Conditional>

			<Conditional if={desc}>
				<DangerousHTML
					className={'description'}
					html={`${desc.replace(/\r\n/g, '<br>')}`}
				/>
			</Conditional>
		</DescriptionSection>
	);

	const getActionSection = () => {
		let actionText: string;
		if (actionPrimary) {
			actionText =
				actionPrimary?.text === 'COPY'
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
		switch (type) {
			case BANNER_TYPES.COUPON:
				return (
					<ActionSection>
						<PrimaryButton
							onClick={() =>
								handlePrimaryBannerActionClick(
									type,
									actionPrimary?.action,
								)
							}
						>
							<Text className='block'>{actionText}</Text>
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
								handlePrimaryBannerActionClick(
									type,
									actionPrimary?.action,
								)
							}
						>
							<Text className='block'>{actionText}</Text>
						</PrimaryButton>

						<Conditional if={tnc}>
							<TermsAndCondition className='block'>{`* ${tnc}`}</TermsAndCondition>
						</Conditional>
					</ActionSection>
				);
			case BANNER_TYPES.ACTION:
				return (
					<ActionSection>
						<Conditional if={actionSecondary}>
							<SecondaryButton className='notranslate block'>
								<Text className='block'>
									{actionSecondary?.text}
								</Text>
							</SecondaryButton>
						</Conditional>
						<PrimaryButton
							onClick={() =>
								handlePrimaryBannerActionClick(
									type,
									actionPrimary?.action,
								)
							}
						>
							<Text className='block'>{actionText}</Text>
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
								handlePrimaryBannerActionClick(
									type,
									actionPrimary?.action,
								)
							}
						>
							<Text className='block'>{actionText}</Text>
						</PrimaryButton>
					</ActionSection>
				);
			}
			default:
				return (
					<ActionSection>
						<PrimaryButton
							onClick={() =>
								handlePrimaryBannerActionClick(
									type,
									actionPrimary?.action,
								)
							}
						>
							<Text className='block'>{actionText}</Text>
						</PrimaryButton>

						<Conditional if={tnc}>
							<TermsAndCondition className='block'>{`* ${tnc}`}</TermsAndCondition>
						</Conditional>
					</ActionSection>
				);
		}
	};

	const getTimerHTML = (time: {
		days: () => number;
		hours: () => any;
		minutes: () => any;
		seconds: () => any;
	}) => {
		if (!time) return null;
		// Create some utility function for
		const days = makeTwoDigit(time.days());
		const hours = makeTwoDigit(time.hours());
		const minutes = makeTwoDigit(time.minutes());
		const seconds = makeTwoDigit(time.seconds());
		const fullWidth = displayType === BANNER_DISPLAY_SIZE.FULL;
		return (
			<TimerContainer fullWidth={fullWidth}>
				<Text className='block'>OFFER ENDS IN</Text>
				<div
					className={
						time.days() > 0
							? 'time-counter with-days'
							: 'time-counter'
					}
				>
					<Conditional if={time.days() > 0}>
						<div className='item'>
							<div className='box'>
								<span>{days}</span>
							</div>
							<div className='desc'>
								<span>days</span>
							</div>
						</div>
						<div className='partition'>
							<span>:</span>
						</div>
					</Conditional>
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

	const getDesktopPopup = () => {
		const fullWidth = displayType === BANNER_DISPLAY_SIZE.FULL;
		const isInformationTypeBanner = type === BANNER_TYPES.INFORMATION;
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
		let dimensionsStyle: Object;
		if (size) {
			const [popupWidth, popupHeight] = size?.split('*') || [];
			dimensionsStyle = {
				width: `${popupWidth}px`,
				height: `${popupHeight}px`,
			};
		}
		return (
			<TimerDesktopModalContainerWrapper>
				<Modal
					open={isModalOpen}
					containerClassName='timer-desktop-modal-container'
					contentClassName={`timer-desktop-modal-content ${
						displayType === BANNER_DISPLAY_SIZE.FULL
							? 'full-width-banner'
							: ''
					}`}
					// @ts-expect-error TS(2769): No overload matches this call.
					dimensionsStyle={dimensionsStyle}
					onRequestClose={onModalClose}
				>
					<BannerWrapper>
						{getCloseIconHTML(displayType)}
						<BannerSection>
							<Conditional if={!isInformationTypeBanner}>
								<BannerDisplayContent
									fullWidth={fullWidth}
									background={background}
								>
									<Conditional if={expiryTime}>
										{/* @ts-expect-error TS(2345): Argument of type 'Duration | undefined' is not ass... Remove this comment to see the full error message */}
										{getTimerHTML(timeRemaining)}
									</Conditional>

									<Conditional
										if={background && background?.url}
									>
										<BannerDisplayImage
											src={getImgixCompressedImageUrl(
												background?.url || '',
											)}
											alt='Free Tour Image'
										/>
									</Conditional>
								</BannerDisplayContent>
							</Conditional>
							<BannerInfoContent
								fullWidth={fullWidth}
								background={background}
								isInformationTypeBanner={
									isInformationTypeBanner
								}
							>
								{getBannerDescriptionHTML(
									bannerTittle,
									description,
									isInformationTypeBanner,
								)}
								{getActionSection()}
							</BannerInfoContent>
						</BannerSection>
					</BannerWrapper>
				</Modal>
			</TimerDesktopModalContainerWrapper>
		);
	};

	const handlePrimaryBannerActionClick = (type?: string, action?: string) => {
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
				const { c: code } = bannerInfo;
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

	const clearTimer = () => window.clearInterval(timer);

	const checkTimeRemaining = (duration: number) => {
		const durationLeft = duration - dayjs(new Date()).valueOf();
		const _timeRemaining = dayjs.duration(durationLeft);
		if (durationLeft < 0) {
			clearTimer();
			setIsNegativeTime(true);
			onModalClose();
		} else {
			setTimeRemaining(_timeRemaining);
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

	if (isServer()) {
		return null;
	}
	if (
		!isValid ||
		displayType === BANNER_DISPLAY_SIZE.BOTTOM ||
		displayType === BANNER_DISPLAY_SIZE.TOP ||
		platform === BANNER_PLATFORM.MOBILE
	) {
		return null;
	}
	if (expiryTime && (!timeRemaining || isNegativeTime)) {
		return null;
	}

	return getDesktopPopup();
};

export default TimerPopup;
