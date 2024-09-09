import { useRef, useState } from 'react';
import { useRive } from '@rive-app/react-canvas';
/* eslint-disable-next-line no-restricted-imports */
import styled, { keyframes } from 'styled-components';

import Image from '@headout/aer/src/atoms/Image';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { RIV_CHAIR_ANIMATION } from 'Constants/constants';
import { strings } from 'Constants/strings';

import loaderCouch from 'Static/svg/loader-couch.svg';
import TYPE_LABELS from 'Static/typography/labels';

const LoaderModalWrapper = styled.div<{ $fadeout: boolean }>`
	@keyframes fadeOut {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}
	padding: 3.75rem;
	animation: name duration timing-function delay iteration-count direction
		fill-mode;
	& > * {
		animation: ${({ $fadeout }) =>
			$fadeout &&
			'fadeOut 1.1s cubic-bezier(0.7, 0, 0.3, 1) 0.8s forwards'};
	}
`;

const LoaderImageWrapper = styled.div<{ isDesktop: boolean }>`
	margin: -1.8125rem auto 0;
	width: 15.875rem;
	height: 15.875rem;
	overflow: hidden;
	@media (max-width: 768px) {
		width: 15.875rem;
		height: 15.875rem;
		margin-top: -1.9375rem;
	}
`;
const LoaderTextWrapper = styled.div<{ isDesktop: boolean }>`
	text-align: center;
	h3 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		margin-bottom: ${({ isDesktop }) => (isDesktop ? '0.25rem' : '0.5rem')};
		color: ${COLORS.GRAY.G2};
	}
	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		color: ${COLORS.GRAY.G2};
	}
`;

const ProgressBarWrapper = styled.div`
	width: 9.25rem;
	height: 0.5rem;
	border-radius: 0.5rem;
	margin: 0 auto 1.8125rem;
	background-color: ${COLORS.PURPS_LEVEL[10]};
	overflow: hidden;
	position: relative;
	@media (max-width: 768px) {
		margin-bottom: 1.5rem;
	}
`;

const ShimmerAnimation = keyframes`
    0% {
        transform: translateX(0%) rotate(29.81deg);
    }
    100% {
        transform: translateX(11.125rem) rotate(29.81deg);
    }
`;

const ProgressBar = styled.div<{
	$completeProgressBar: boolean;
	$transformPer: number;
}>`
	@keyframes ProgressBarCompletion {
		from {
			transform: translateX(${({ $transformPer }) => $transformPer}%);
		}
		to {
			transform: translateX(100%);
		}
	}
	@keyframes ProgressBarAnimation {
		25% {
			transform: translateX(30%);
		}
		50% {
			transform: translateX(55%);
		}
		62% {
			transform: translateX(65%);
		}
		75% {
			transform: translateX(75%);
		}
		100% {
			transform: translateX(92%);
		}
	}
	width: 9.25rem;
	height: 0.5rem;
	border-radius: 0.5rem;
	background-color: ${COLORS.BRAND_COLORS.PURPS};
	overflow: hidden;
	position: absolute;
	left: -100%;
	animation: ${({ $completeProgressBar }) =>
		$completeProgressBar
			? 'ProgressBarCompletion 1s cubic-bezier(0.7, 0, 0.3, 1) forwards'
			: 'ProgressBarAnimation 20s cubic-bezier(0.7, 0, 0.3, 1) forwards'};
	transition: translate 1s cubic-bezier(0.7, 0, 0.3, 1);
	&::before {
		content: '';
		width: 0.6706rem;
		height: 1.3862rem;
		top: -0.5rem;
		left: -1.25rem;
		position: absolute;
		filter: blur(9.5px);
		background-color: ${COLORS.BRAND_COLORS.HEADOUT_CANDY};
		animation: ${ShimmerAnimation} 1750ms cubic-bezier(0.7, 0, 0.3, 1)
			infinite;
	}
`;

type TReservationLoaderProps = {
	isDesktop: boolean;
	completeProgressBar: boolean;
};

export const ReservationLoaderModal = ({
	isDesktop,
	completeProgressBar,
}: TReservationLoaderProps) => {
	const [useFallbackLogo, setUseFallbackLogo] = useState(true);
	const barRef = useRef<HTMLDivElement | null>(null);
	const wrapperRef = useRef<HTMLDivElement | null>(null);
	const { RiveComponent } = useRive({
		src: RIV_CHAIR_ANIMATION,
		artboard: 'seatLoader',
		stateMachines: 'State Machine 1',
		autoplay: true,
		onLoad: () => {
			setUseFallbackLogo(false);
		},
		onLoadError: () => {
			setUseFallbackLogo(true);
		},
	});
	let transformPer = 0;
	if (!transformPer && wrapperRef.current && barRef.current)
		transformPer = Math.floor(
			(1 -
				(wrapperRef.current?.getBoundingClientRect().left -
					barRef.current?.getBoundingClientRect().left) /
					barRef.current?.getBoundingClientRect().width) *
				100,
		);
	return (
		<LoaderModalWrapper $fadeout={completeProgressBar && isDesktop}>
			<LoaderImageWrapper isDesktop={isDesktop}>
				{useFallbackLogo && (
					<Image
						alt='loader couch image placeholder'
						src={loaderCouch}
						width={isDesktop ? 254 : 259}
						height={isDesktop ? 254 : 259}
					/>
				)}
				<RiveComponent
					width={isDesktop ? 254 : 259}
					height={isDesktop ? 254 : 259}
				/>
			</LoaderImageWrapper>
			<ProgressBarWrapper ref={wrapperRef}>
				<ProgressBar
					ref={barRef}
					$transformPer={transformPer}
					$completeProgressBar={completeProgressBar}
				/>
			</ProgressBarWrapper>
			<LoaderTextWrapper isDesktop={isDesktop}>
				<h3
					dangerouslySetInnerHTML={{
						__html: strings.BROADWAY_SELECT.LOADER_HEADING,
					}}
				/>
				<p>{strings.BROADWAY_SELECT.LOADER_TEXT}</p>
			</LoaderTextWrapper>
		</LoaderModalWrapper>
	);
};
