import React, { useEffect, useState } from 'react';
import Router from 'next/router';
import type { Duration } from 'dayjs/plugin/duration';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';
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

	height: 9.6em;
	padding: 0 12em;
	transition: all 0.2s ease-in-out 0s;
`;

const TimerSection = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 1em;
	width: 17.3rem;

	&.with-days {
		width: 21.7rem;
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
		margin: -0.6em 0.8em 0;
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
	padding: 1.5em 0;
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
			margin-left: 0.8em;
		}
	}
`;

const CloseBannerButton = styled.button`
	width: 4.4em;
	height: 4.4em;
	cursor: pointer;
	background-color: ${COLORS.PURPS_LEVEL[10]};
	display: flex;
	justify-content: center;
	align-items: center;
	border-radius: 0.8em;

	svg {
		width: 1.3em;
		height: 1.3em;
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
	padding: 1em 6em;
	width: ${({ isFreeTour }) => (isFreeTour ? '40%' : 'auto')};
	border: ${({ isCouponCode }) =>
		isCouponCode ? '1px dashed #fff' : '1px solid #fff'};
	border-color: ${({ lightBanner }) =>
		lightBanner ? colors.GREY_DS.G4 : '#fff'};
	margin-right: 1em;
	span {
		color: ${({ lightBanner }) =>
			lightBanner ? colors.SLATE_BLACK : colors.WHITE};
	}
`;

const PrimaryButton = styled.button<{ isFreeTour?: boolean }>`
	display: flex;
	justify-content: center;
	align-items: center;
	height: 4.8em;
	width: ${({ isFreeTour }) => (isFreeTour ? '40%' : '20em')};
	background: ${colors.PURPS};
	border-radius: 0.4em;
`;

const CopyCodeButton = styled.button`
	display: flex;
	justify-content: center;
	align-items: center;
	width: 20.4em;
	height: 4.4em;
	cursor: pointer;
	border-radius: 0.8em;
	background: ${colors.PURPS};
`;

const ButtonText = styled.span`
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	color: ${colors.WHITE};
`;

const Partition = styled.div<{ show?: boolean }>`
	width: 0;
	height: 4.8em;
	border-right: ${({ show }) =>
		show ? `1px solid ${colors.PURPS_LEVEL[50]}` : 'none'};
	margin: ${({ show }) => (show ? '1em 2.4em' : '0')};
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
