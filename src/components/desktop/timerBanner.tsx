import React, { useEffect, useState } from 'react';
import Router from 'next/router';
import type { Duration } from 'dayjs/plugin/duration';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import Conditional from 'Components/common/conditional';

import { CancelIconSvg } from 'Assets/svg/feedPage/CancelIconSvg';

import { copyTextToClipboard } from 'Utils/clipboardUtils';
import dayjs from 'Utils/dayjsUtil';
import { isServer } from 'Utils/envUtils';
import { makeTwoDigit } from 'Utils/gen';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';

import {
	BANNER_PLATFORM,
	BANNER_POSITION,
	BANNER_TYPES,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import DangerousHTML from '../common/dangerousHTML';

const BannerWrapper = styled.div<{ lightBanner?: boolean; position?: string }>`
	background: ${({ lightBanner }) =>
		lightBanner ? '#F8F6FF' : colors.GREY['22']};
	width: 100%;
	left: 0;
	position: fixed;
	display: flex;
	justify-content: center;
	align-items: center;
	z-index: 998;
	top: ${({ position }) => (position === BANNER_POSITION.TOP ? 0 : 'auto')};
	bottom: ${({ position }) =>
		position === BANNER_POSITION.BOTTOM ? 0 : 'auto'};

	border-top: ${({ lightBanner }) =>
		lightBanner && `2px solid ${colors.BRAND_COLORS.PURPS}`};

	height: 6rem;
	padding: 0 7.5rem;
	transition: all 0.2s ease-in-out 0s;
`;

const TimerSection = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 0.625rem;
	width: 10.8125rem;

	&.with-days {
		width: 13.5625rem;
	}

	.item,
	.partition {
		display: flex;
		flex-direction: column;

		span {
			${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)}
		}
	}

	.partition {
		margin: -0.375rem 0.5rem 0;
	}
`;

const DescriptionSection = styled.div<{
	isSecondaryButtonAvailable?: boolean;
	lightBanner?: boolean;
}>`
	display: flex;
	flex: ${({ isSecondaryButtonAvailable }) =>
		isSecondaryButtonAvailable ? 1 : 1.5};
	flex-direction: column;
	justify-content: flex-start;
	padding: 0.9375rem 0;
	.description {
		color: ${({ lightBanner }) =>
			lightBanner ? colors.SLATE_BLACK : colors.WHITE};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}
`;

const ActionSectionContainer = styled.div`
	display: flex;
	justify-content: flex-end;

	button {
		&:not(:first-child) {
			margin-left: 0.5rem;
		}
	}
`;

const CloseBannerButton = styled.button`
	width: 2.75rem;
	height: 2.75rem;
	cursor: pointer;
	background-color: ${COLORS.PURPS_LEVEL[10]};
	display: flex;
	justify-content: center;
	align-items: center;
	border-radius: 0.5rem;

	svg {
		width: 0.8125rem;
		height: 0.8125rem;
		stroke: ${COLORS.BRAND_COLORS.PURPS};
		stroke-width: 1px;
	}
`;

const Title = styled.span<{
	lightBanner?: boolean;
}>`
	color: ${({ lightBanner }) => (lightBanner ? colors.BLACK : colors.WHITE)};
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)}
`;

const SecondaryButton = styled.button<{
	isFreeTour?: boolean;
	isCouponCode?: boolean;
	lightBanner?: boolean;
}>`
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 0.625rem 3.75rem;
	width: ${({ isFreeTour }) => (isFreeTour ? '40%' : 'auto')};
	border: ${({ isCouponCode }) =>
		isCouponCode ? '1px dashed #fff' : '1px solid #fff'};
	border-color: ${({ lightBanner }) =>
		lightBanner ? colors.GREY_DS.G4 : '#fff'};
	margin-right: 0.625rem;
	span {
		color: ${({ lightBanner }) =>
			lightBanner ? colors.SLATE_BLACK : colors.WHITE};
	}
`;

const PrimaryButton = styled.button<{ isFreeTour?: boolean }>`
	display: flex;
	justify-content: center;
	align-items: center;
	height: 3rem;
	width: ${({ isFreeTour }) => (isFreeTour ? '40%' : '12.5rem')};
	background: ${colors.PURPS};
	border-radius: 0.25rem;
`;

const CopyCodeButton = styled.button`
	display: flex;
	justify-content: center;
	align-items: center;
	width: 12.75rem;
	height: 2.75rem;
	cursor: pointer;
	border-radius: 0.5rem;
	background: ${colors.PURPS};
`;

const ButtonText = styled.span`
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	color: ${colors.WHITE};
`;

const Partition = styled.div<{ show?: boolean }>`
	width: 0;
	height: 3rem;
	border-right: ${({ show }) =>
		show ? `1px solid ${colors.PURPS_LEVEL[50]}` : 'none'};
	margin: ${({ show }) => (show ? '0.625rem 1.5rem' : '0')};
`;

const ActionSection = ({
	isBannerSticky,
	actionPrimary,
	actionSecondary,
	getCloseIconHTML,
	handlePrimaryBannerClick,
	type,
}: any) => {
	let actionText: string;
	if (actionPrimary) {
		actionText =
			actionPrimary?.text === 'COPY'
				? strings.FREE_TOUR_CONTENT.POPUP_COPY
				: actionPrimary.text;
	}
	// @ts-expect-error TS(2454): Variable 'actionText' is used before being assigne... Remove this comment to see the full error message
	if (!actionText) {
		actionText = strings.FREE_TOUR_CONTENT.POPUP_COPY;
	}
	switch (type) {
		case BANNER_TYPES.COUPON:
			return (
				<ActionSectionContainer>
					<CopyCodeButton
						onClick={() =>
							handlePrimaryBannerClick(
								type,
								actionPrimary?.action,
							)
						}
					>
						<ButtonText className='block'>{actionText}</ButtonText>
					</CopyCodeButton>
					{!isBannerSticky && getCloseIconHTML()}
				</ActionSectionContainer>
			);
		case BANNER_TYPES.ACTION:
			return (
				<ActionSectionContainer>
					<Conditional if={actionSecondary}>
						<SecondaryButton className='notranslate block'>
							<ButtonText className='block'>
								{actionSecondary?.text}
							</ButtonText>
						</SecondaryButton>
					</Conditional>
					<PrimaryButton
						onClick={() =>
							handlePrimaryBannerClick(
								type,
								actionPrimary?.action,
							)
						}
					>
						<ButtonText className='block'>{actionText}</ButtonText>
					</PrimaryButton>
				</ActionSectionContainer>
			);
		default:
			return (
				<ActionSectionContainer>
					<Conditional if={actionSecondary}>
						<SecondaryButton className='notranslate block'>
							<ButtonText className='block'>
								{actionSecondary?.text}
							</ButtonText>
						</SecondaryButton>
					</Conditional>
					<PrimaryButton onClick={() => handlePrimaryBannerClick()}>
						<ButtonText className='block'>{actionText}</ButtonText>
					</PrimaryButton>
					{!isBannerSticky && getCloseIconHTML()}
				</ActionSectionContainer>
			);
	}
};

type Props = {
	location?: any;
	bannerInfo: {
		t: string;
		desc?: string;
		c: string;
		d: number;
		type?: any;
		actionPrimary?: any;
		actionSecondary?: any;
		isValid: boolean;
		platform?: any;
		isBannerSticky?: boolean;
		onClose?: string;
	};
	stayOpenOnCTAClick?: boolean;
	lightBanner?: boolean;
	onPrimaryCTAClicked?: () => void;
	onTimerBannerClose: () => void;
};

const TimerBanner = ({
	location,
	bannerInfo,
	onTimerBannerClose,
	stayOpenOnCTAClick,
	onPrimaryCTAClicked,
	lightBanner = true,
}: Props) => {
	const [timeRemaining, setTimeRemaining] = useState<Duration>();
	const [isNegativeTime, setIsNegativeTime] = useState(true);
	const [isModalOpen, setIsModalOpen] = useState(true);
	const [increasedPadding, setIncreasedPadding] = useState(false);

	const [timer, setTimer] = useState<NodeJS.Timer>();

	const {
		t: title,
		desc,
		c: code,
		d: expiryTime,
		type,
		actionPrimary,
		isValid,
		actionSecondary,
		platform,
		isBannerSticky = false,
		onClose,
	} = bannerInfo;

	useEffect(() => {
		if (isValid && expiryTime) {
			startTimer();
		}
		return () => {
			clearTimer();
		};
	}, []);

	useEffect(() => {
		const mainPage = document.querySelector<HTMLElement>('.content-main');
		if (mainPage && !increasedPadding) {
			setIncreasedPadding(true);
			mainPage.style.paddingBottom = '8em';
		}
	}, [increasedPadding]);

	const onBannerClose = () => {
		setIsModalOpen(false);
		onTimerBannerClose?.();
	};

	const getCloseIconHTML = () => (
		<CloseBannerButton onClick={onBannerClose}>
			<CancelIconSvg />
		</CloseBannerButton>
	);

	const getTimerHTML = (time: {
		days: () => number;
		hours: () => any;
		minutes: () => any;
		seconds: () => any;
	}) => {
		if (!time) return null;
		const days = time && makeTwoDigit(time.days());
		const hours = time && makeTwoDigit(time.hours());
		const minutes = time && makeTwoDigit(time.minutes());
		const seconds = time && makeTwoDigit(time.seconds());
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

	const getPartition = (expiryTime?: number) => (
		<Partition show={!!expiryTime} />
	);

	const startTimer = () => {
		checkTimeRemaining(expiryTime);
		setTimer(
			setInterval(() => {
				checkTimeRemaining(expiryTime);
			}, 1000),
		);
	};

	const clearTimer = () => {
		clearInterval(timer);
	};

	const checkTimeRemaining = (duration: number) => {
		const durationLeft = duration - dayjs(new Date()).valueOf();
		const _timeRemaining = dayjs.duration(durationLeft);
		if (durationLeft < 0) {
			clearTimer();
			setIsNegativeTime(true);
		} else {
			setTimeRemaining(_timeRemaining);
			setIsNegativeTime(false);
		}
	};

	const handlePrimaryBannerClick = (type?: string, action?: string) => {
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

	const shouldHideBanner = () => {
		return (
			doesCurrentRouteIncludeString('svg-tours', location) ||
			doesCurrentRouteIncludeString('seatmap-tours', location)
		);
	};
	if (isServer() || shouldHideBanner()) {
		return null;
	}

	// Don't want the banner if position is set to NONE or bannerInfo is invalid.
	if (
		onClose === BANNER_POSITION.NONE ||
		!isValid ||
		platform === BANNER_PLATFORM.MOBILE
	) {
		return null;
	}

	// Don't want to show this as the expiry for the code is already passed.
	if ((expiryTime && (!timeRemaining || isNegativeTime)) || !isModalOpen) {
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
			<Conditional if={expiryTime}>
				{/* @ts-expect-error TS(2345): Argument of type 'Duration | undefined' is not ass... Remove this comment to see the full error message */}
				{getTimerHTML(timeRemaining)}
			</Conditional>
			{getPartition(expiryTime)}
			<DescriptionSection
				isSecondaryButtonAvailable={!!actionSecondary}
				lightBanner={lightBanner}
			>
				<Conditional if={title}>
					<Title
						className='block notranslate'
						lightBanner={lightBanner}
					>
						{title}
					</Title>
				</Conditional>

				<Conditional if={description}>
					<DangerousHTML
						className='description'
						html={`${description.replace(/\r\n/g, '<br>')}`}
					/>
				</Conditional>
			</DescriptionSection>
			<ActionSection
				isBannerSticky={isBannerSticky}
				actionPrimary={actionPrimary}
				actionSecondary={actionSecondary}
				type={type}
				getCloseIconHTML={getCloseIconHTML}
				handlePrimaryBannerClick={handlePrimaryBannerClick}
			/>
		</BannerWrapper>
	);
};

export default TimerBanner;
