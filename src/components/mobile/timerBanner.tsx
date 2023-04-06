import React, { useEffect, useState } from 'react';
import Router from 'next/router';
import type { Duration } from 'dayjs/plugin/duration';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';
import { COLORS } from '@headout/fresh-aer';

import Conditional from 'Components/common/conditional';
import DangerousHTML from 'Components/common/dangerousHTML';

import { copyTextToClipboard } from 'Utils/clipboardUtils';
import dayjs from 'Utils/dayjsUtil';
import { isServer } from 'Utils/envUtils';
import {
	getHeightForContainerInPixels,
	getNodeFromClassName,
	makeTwoDigit,
} from 'Utils/gen';
import { read, write } from 'Utils/localStorageUtils';
import { log } from 'Utils/logUtils';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';

import {
	BANNER_PLATFORM,
	BANNER_POSITION,
	BANNER_TYPES,
	TIMER_INFO_EXPERIMENT,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

const TimerSection = styled.div`
	position: fixed;
	left: 0;
	bottom: 6em;
	width: 100%;
	display: flex;
	align-items: center;
	transition: all 0.2s ease-in-out 0s;
	justify-content: space-between;
	cursor: pointer;
	background: ${COLORS.BRAND_COLORS.PURPS};
	border-bottom: 1px solid #ebebeb;
	z-index: 100;

	&.booking-flow-banner {
		top: 5rem;
		bottom: auto;
	}
`;

const TimerDesciptionSection = styled.div`
	display: flex;
	width: 100%;
	align-items: center;
	padding: 1.4rem 2.4rem;

	color: white;

	.timer-section {
		display: flex;
		flex-direction: column;
		justify-content: flex-start;
		align-items: flex-end;
		width: 30%;

		.top-text {
			letter-spacing: 2.5px;
			text-align: center;
			color: #ffffff;
			text-transform: uppercase;

			span {
				color: ${COLORS.BRAND_COLORS.WHITE};
				font-size: 1em;
				line-height: 1.31;
			}
		}

		.time-counter {
			display: flex;
			align-items: center;
			justify-content: center;
			align-content: center;

			&.with-days {
				.item {
					.box {
						span {
							${getFontDetailsByLabel(
								TYPE_LABELS.UI_LABEL_REGULAR_HEAVY,
							)}
						}
					}

					.desc {
						display: none;

						span {
							font-familty: 'Halyard Text';
							color: ${COLORS.BRAND_COLORS.WHITE};
							font-size: 1.4em;
							line-height: 1.31;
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

					span {
						${getFontDetailsByLabel(
							TYPE_LABELS.UI_LABEL_REGULAR_HEAVY,
						)}
						color: ${COLORS.BRAND_COLORS.WHITE};
					}
				}

				.desc {
					display: none;
					text-align: left;
					color: ${COLORS.BRAND_COLORS.WHITE};
					align-items: center;
					justify-content: center;
					transform: translateY(-0.2rem);

					span {
						color: ${COLORS.BRAND_COLORS.WHITE};
						${getFontDetailsByLabel(
							TYPE_LABELS.UI_LABEL_REGULAR_HEAVY,
						)};
					}
				}
			}

			.partition {
				display: flex;
				font-weight: normal;
				text-align: center;
				color: #545454;
				flex-direction: column;
				margin: 0 0.1em;
				transform: translateY(-0.1rem);

				span {
					color: ${COLORS.BRAND_COLORS.WHITE};
					font-size: 1.5em;
					line-height: 1.31;
				}
			}
		}
	}

	.description {
		margin-top: 0.1em;
		color: ${COLORS.BRAND_COLORS.WHITE};
		letter-spacing: normal;

		&.timer-text {
			font-family: halyard-text, -apple-system, BlinkMacSystemFont,
				'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
			margin-top: 0;
			width: 70%;
			color: ${COLORS.BRAND_COLORS.WHITE};
			font-size: 1.4rem;
			line-height: 1.6rem;
			justify-content: flex-end;
		}
	}
`;

const StickyBannerDescriptionSection = styled.div`
	display: flex;
	flex-direction: column;
	width: 60%;
	justify-content: center;
	padding: 1.6em;

	.description {
		margin-top: 0.1em;
		font-size: 1.2em;
		color: #ffffff;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}

	.title {
		margin-top: 0.1em;
		font-size: 1.2em;
		color: #ffffff;
		letter-spacing: normal;

		span {
			font-size: 1em;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		}
	}
`;

const ActionSectionCouponBanner = styled.div`
	display: flex;
	justify-content: flex-end;
	align-items: center;
	width: 40%;
	padding: 1.6em;

	.primary-action-button {
		display: flex;
		justify-content: center;
		align-items: center;
		padding: 1em;
		background-color: ${COLORS.BRAND_COLORS.WHITE};
		border-radius: 0.4rem;

		span {
			font-size: 1em;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			color: ${COLORS.BRAND_COLORS.PURPS};
		}
	}
`;

type Props = {
	location?: any;
	bannerInfo: any;
	pageNode: any;
	stayOpenOnCTAClick?: boolean;
	callback?: () => void;
	onPrimaryCTAClicked?: () => void;
	setShowTimerPopUp: (showTimerPopup: boolean) => void;
};

const TimerBanner = ({
	location,
	pageNode,
	setShowTimerPopUp,
	callback,
	bannerInfo,
	stayOpenOnCTAClick,
	onPrimaryCTAClicked,
}: Props) => {
	const [timeRemaining, setTimeRemaining] = useState<Duration>();
	const [isNegativeTime, setIsNegativeTime] = useState(true);
	const [showBanner, setShowBanner] = useState(false);

	const [timer, setTimer] = useState<NodeJS.Timer>();

	useEffect(() => {
		const { isValid, d } = bannerInfo;
		if (isValid && d) {
			startTimer();
		}
		return () => {
			clearTimer();
			if (pageNode) {
				const mobileHeaderHeight = getHeightForContainerInPixels(
					getNodeFromClassName('mobile-header') ||
						getNodeFromClassName('booking-flow-header'),
				);
				pageNode.style.paddingTop = `${mobileHeaderHeight}px`;
			}
		};
	}, []);

	useEffect(() => {
		const { onClose, isValid, platform } = bannerInfo;
		// Don't want the banner if position is set to NONE or bannerInfo is invalid.
		if (
			onClose === BANNER_POSITION.NONE ||
			!isValid ||
			platform === BANNER_PLATFORM.DESKTOP
		) {
			return;
		}
		const { d: expiryTime } = bannerInfo;
		// Don't want to show this as the expiry for the code is already passed.
		if (expiryTime && (!timeRemaining || isNegativeTime)) {
			return;
		}
		if (!showBanner && pageNode && getComputedStyle(pageNode)?.height) {
			setShowBanner(true);
			callback?.();
		}
		if (showBanner && !(pageNode && getComputedStyle(pageNode)?.height)) {
			setShowBanner(false);
		}
	}, [timeRemaining, isNegativeTime, showBanner]);

	const onBannerClose = () => {
		setShowBanner(false);
	};

	const getTimerHTML = (time: {
		days: () => number;
		hours: () => any;
		minutes: () => any;
		seconds: () => any;
	}) => {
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
					</div>
					<div className='partition'>
						<span>:</span>
					</div>
					<div className='item'>
						<div className='box'>
							<span>{minutes}</span>
						</div>
					</div>
					<div className='partition'>
						<span>:</span>
					</div>
					<div className='item'>
						<div className='box'>
							<span>{seconds}</span>
						</div>
					</div>
				</div>
			</div>
		);
	};

	const getCouponStickyStrip = () => {
		const { c: code, isValid, t } = bannerInfo;
		const title = t ? t : strings.FREE_TOUR_CONTENT.MOBILE_BANNER_TITLE;
		const description = strings.formatString(
			strings.CPPC_USE_CODE_CHECKOUT.WITHOUT_TITLE,
			code,
		);
		if (!isValid) {
			callback?.();
			return null;
		}
		return (
			<TimerSection
				className={
					getNodeFromClassName('booking-flow-header')
						? 'booking-flow-banner'
						: ''
				}
			>
				<StickyBannerDescriptionSection>
					<Conditional if={title}>
						<div className='title'>
							<span>{title}</span>
						</div>
					</Conditional>

					<Conditional if={description}>
						<DangerousHTML
							className={'description'}
							html={`${description.replace(/\r\n/g, '<br>')}`}
						/>
					</Conditional>
				</StickyBannerDescriptionSection>
				<div className='partition-section' />
				<ActionSectionCouponBanner>
					{getActionSection()}
				</ActionSectionCouponBanner>
			</TimerSection>
		);
	};

	const getTimeUrgencyStrip = (
		expiryTime: any,
		time: {
			days: () => number;
			hours: () => any;
			minutes: () => any;
			seconds: () => any;
		},
		description: string,
	) => {
		const { isValid } = bannerInfo;
		if (!isValid) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			callback();
			return null;
		}
		return (
			<TimerSection
				className={`timer-banner with-gradient ${
					getNodeFromClassName('booking-flow-header')
						? 'booking-flow-banner'
						: ''
				}`}
				onClick={handleTimeUrgencyBannerClose}
			>
				<TimerDesciptionSection>
					<Conditional if={description}>
						<DangerousHTML
							className='description timer-text'
							html={`${description.replace(/\r\n/g, '<br>')}`}
						/>
					</Conditional>

					<Conditional if={expiryTime}>
						{getTimerHTML(time)}
					</Conditional>
				</TimerDesciptionSection>
			</TimerSection>
		);
	};

	const getActionSection = () => {
		const { actionPrimary, type } = bannerInfo;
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
					handlePrimaryBannerClick(type, actionPrimary?.action)
				}
			>
				<span>{actionText}</span>
			</div>
		);
	};

	const handlePrimaryBannerClick = (type: any, action: any) => {
		const { c: code, isBannerSticky = false } = bannerInfo;
		switch (type) {
			case BANNER_TYPES.COUPON:
			case undefined:
				copyTextToClipboard(code, 'Coupon code copied!');
				if (!isBannerSticky && !stayOpenOnCTAClick) onBannerClose();
				onPrimaryCTAClicked?.();

				break;
			case BANNER_TYPES.ACTION:
			default:
				if (action) Router.push(action);
				if (!isBannerSticky) onBannerClose();
				break;
		}
	};

	const handleTimeUrgencyBannerClose = () => {
		try {
			const storeValue = read(TIMER_INFO_EXPERIMENT);
			storeValue.openModal = true;
			write(TIMER_INFO_EXPERIMENT, storeValue);
		} catch (e) {
			log(e);
		}
		setShowTimerPopUp(true);
	};

	const startTimer = () => {
		checkTimeRemaining(bannerInfo.d);
		setTimer(
			setInterval(() => {
				checkTimeRemaining(bannerInfo.d);
			}, 1000),
		);
	};

	const checkTimeRemaining = (duration: any) => {
		const durationLeft = duration - dayjs(new Date()).valueOf();
		const timeRemaining = dayjs.duration(durationLeft);
		if (durationLeft < 0) {
			clearTimer();
			setIsNegativeTime(true);
		} else {
			setTimeRemaining(timeRemaining);
			setIsNegativeTime(false);
		}
	};

	const shouldHideBanner = () =>
		doesCurrentRouteIncludeString('seatmap-tours', location) ||
		doesCurrentRouteIncludeString('help', location);

	const clearTimer = () => window.clearInterval(timer);

	const { c: code, type, d: expiryTime } = bannerInfo;

	if (isServer() || shouldHideBanner() || !showBanner) {
		return null;
	}

	const description = `${strings.formatString(
		strings.CPPC_USE_CODE_DISCOUNT.WITHOUT_TITLE,
		code,
	)}`;

	switch (type) {
		case BANNER_TYPES.COUPON: {
			return getCouponStickyStrip();
		}
		default: {
			// @ts-expect-error TS(2345): Argument of type 'Duration | undefined' is not ass... Remove this comment to see the full error message
			return getTimeUrgencyStrip(expiryTime, timeRemaining, description);
		}
	}
};

export default TimerBanner;
