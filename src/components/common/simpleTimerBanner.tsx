import React, { useEffect } from 'react';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import TYPE_LABELS from 'Static/typography/labels';
import { Duration } from 'moment';
import { CloseIcon } from 'Assets/svg/checkout';
import colors from 'Static/typography/colors';
import { makeTwoDigit } from 'Utils/gen';
import { strings } from 'Constants/strings';

const TimeVal = styled.span`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
`;

const TimerBanner = styled.div`
	background: ${colors.LIGHT_BLUE};
	color: ${colors.GREY_DS.G2};
	position: sticky;
	top: 7.7rem;
	z-index: 999;

	@media (max-width: 768px) {
		top: 5.6rem;
	}
`;

const Description = styled.span`
	max-width: calc(100% - 3.2rem); // close icon overlap
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
`;

const CloseButton = styled.div`
	position: absolute;
	top: 50%;
	right: 0.8rem;
	cursor: pointer;
	padding: 0.8rem;
	transform: translate(-50%, -50%);
	path {
		stroke-width: 0.15rem;
	}
`;

const BannerWrapper = styled.div`
	max-width: 124.8rem;
	padding: 1.6rem 2.4rem;
	margin: 0 auto;
	position: relative;
	display: flex;
	justify-content: left;
	column-gap: 0.4rem;
	align-items: center;
`;

const Timer = ({
	duration,
	onTimeout,
}: {
	duration: Duration;
	onTimeout: Function;
}) => {
	const [elapsedSeconds, setSeconds] = React.useState(0);
	const currentDuration = duration.clone().subtract(elapsedSeconds, 's');
	const id = React.useRef(null);
	const clear = () => {
		window.clearInterval(id.current);
	};

	React.useEffect(() => {
		id.current = window.setInterval(() => {
			setSeconds(eS => eS + 1);
		}, 1000);
		return () => clear();
	}, []);

	React.useEffect(() => {
		if (currentDuration.asSeconds() <= 0) {
			clear();
			onTimeout();
		}
	}, [currentDuration]);

	return (
		<>
			{' '}
			{makeTwoDigit(currentDuration.minutes())}:
			{makeTwoDigit(currentDuration.seconds())}
		</>
	);
};

const SimpleTimerBanner = ({
	description,
	onClose,
	duration,
	timerKey,
}: {
	description: string | React.Component;
	duration: Duration;
	onClose: Function;
	timerKey?: string;
}) => {
	const [isVisible, setVisible] = React.useState(true);
	const [startTime, setStartedAt] = React.useState(null);
	const finalDuration = duration.subtract(
		new Date().getTime() - parseInt(startTime),
		'milliseconds',
	);
	const onTimeout = () => {
		setVisible(false);
		onClose({ reason: 'Timer' });
	};

	const onCloseClick = () => {
		setVisible(false);
		onClose({ reason: 'User' });
	};

	React.useEffect(() => {
		if (isVisible) {
			const timerStartedAt = window.localStorage.getItem(timerKey);
			let startedAt = new Date().getTime().toString();
			if (timerStartedAt) {
				startedAt = timerStartedAt;
			} else {
				window.localStorage.setItem(timerKey, startedAt);
			}

			setStartedAt(startedAt);
		}
	}, []);

	if (!isVisible || finalDuration.asSeconds() < 0) return null;
	const timer = <Timer onTimeout={onTimeout} duration={finalDuration} />;
	let bannerContent = (
		<>
			<Description>{description}</Description>
			<TimeVal>{timer}</TimeVal>
		</>
	);
	if (typeof description === 'string' && description.includes('{0}')) {
		bannerContent = (
			<Description>
				{strings.formatString(description, <TimeVal>{timer}</TimeVal>)}
			</Description>
		);
	}

	return (
		<TimerBanner>
			<BannerWrapper>
				{bannerContent}
				<CloseButton onClick={onCloseClick}>
					<CloseIcon />{' '}
				</CloseButton>
			</BannerWrapper>
		</TimerBanner>
	);
};

export default SimpleTimerBanner;
