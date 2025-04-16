/* Packages */
import React, { useEffect, useRef, useState } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Icon } from '@headout/eevee';
import Hourglass from '@headout/onix/web/ui/stroke/Hourglass';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';

import { calculateTimeLeft, getHumanReadableDuration } from 'Utils/dateUtils';
import { requestInterval } from 'Utils/gen';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

type CommonStyleProps = {
	isDesktop: boolean;
	isModal: boolean;
	experimentalTimer?: boolean;
};

export const TimerWrapper = styled.div<CommonStyleProps>`
	background-color: ${colors.FADED_PALE};
	${({ isDesktop }) =>
		getRemValuesForStyling(
			{
				'padding-left': isDesktop ? 24 : 16,
				'padding-right': isDesktop ? 24 : 16,
			},
			isDesktop,
		)}
	display: flex;
	gap: 0.25rem;
	align-items: center;
	${({ isDesktop, isModal }) =>
		!isDesktop &&
		!isModal &&
		getRemValuesForStyling({ 'margin-bottom': 16 }, isDesktop)}
	${({ isDesktop, isModal }) =>
		isModal && isDesktop
			? `justify-content:space-between;`
			: `justify-content:center; align-items:center; gap: 0.25rem`}
	${({ experimentalTimer }) =>
		experimentalTimer && `padding: 6px 16px !important;`}
`;

const TextWrapper = styled.div<CommonStyleProps>`
	color: ${colors.PEACHY_ORANGE};
	${({ isDesktop, isModal }) => {
		let style = '';
		style += getRemValuesForStyling(
			{
				'padding-top': isModal ? (isModal && isDesktop ? 8 : 9) : 10,
				'padding-bottom': isModal ? (isModal && isDesktop ? 8 : 9) : 10,
			},
			isDesktop,
		);
		style += getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR);
		return style;
	}};
`;

const TimeWrapper = styled.div<CommonStyleProps>`
	color: ${colors.PEACHY_ORANGE};
	${({ isDesktop, isModal }) =>
		getRemValuesForStyling(
			{
				'padding-top': isModal ? (isModal && isDesktop ? 6 : 7) : 8,
				'padding-bottom': isModal ? (isModal && isDesktop ? 6 : 7) : 8,
			},
			isDesktop,
		)}
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
`;

interface Interval {
	stop: Function;
	value?: any;
}

const Timer = ({
	expiryTime,
	text = null,
	onTimeOver = null,
	isDesktop = false,
	isModal = false,
	experimentalTimer = false,
}: {
	expiryTime: Date;
	text: String | null;
	onTimeOver: Function | null;
	isDesktop?: boolean;
	isModal?: boolean;
	experimentalTimer?: boolean;
}) => {
	const [timeLeft, setTimeLeft] = useState(calculateTimeLeft(expiryTime));
	let intervalRef = useRef<Interval>();
	const tick = () => {
		setTimeLeft(calculateTimeLeft(expiryTime));
		// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		if (timeLeft <= 0) intervalRef.current.stop(intervalRef.current.value);
	};
	useEffect(() => {
		intervalRef.current = requestInterval(tick, 1000);
	}, []);
	useEffect(() => {
		if (timeLeft <= 0) {
			onTimeOver && onTimeOver();
		}
	}, [timeLeft]);

	return (
		// <Conditional if={expiryTime && text && timeLeft > 0}>
		<TimerWrapper
			experimentalTimer={experimentalTimer}
			isDesktop={isDesktop}
			isModal={isModal}
			data-qa-marker='seat-selection-timer'
		>
			<Conditional if={!experimentalTimer}>
				<Icon
					svg={Hourglass}
					aria-label='hour glass icon'
					height={16}
					width={16}
					className={css({
						color: 'core.peachyorange.800',
					})}
				/>
			</Conditional>
			<TextWrapper isDesktop={isDesktop} isModal={isModal}>
				{text}
			</TextWrapper>
			<TimeWrapper isDesktop={isDesktop} isModal={isModal}>
				{getHumanReadableDuration(timeLeft)}
			</TimeWrapper>
		</TimerWrapper>
		// </Conditional>
	);
};

export default Timer;
