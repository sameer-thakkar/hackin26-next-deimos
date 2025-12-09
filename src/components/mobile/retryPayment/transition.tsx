import { useEffect, useRef, useState } from 'react';

import { Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import RenderOneOf from 'Components/common/renderOneOf';
import { AnimatedCanvasBackground } from 'Components/desktop/verificationPage/components/animatedCanvasBackground';

import { ExclamationMark } from 'Assets/svg/paymentRetry';

import PlatformUtils from 'Utils/platformUtils';

import { strings } from 'Constants/strings';

const container = css({
	height: '100svh',
	width: '100%',
	backgroundColor: 'semantic.cta.white',
	display: 'flex',
	justifyContent: 'center',
	alignItems: 'center',
	flexDirection: 'column',
	gap: 'space.4',
	position: 'absolute',
	top: 0,
	zIndex: 102,
});

const header = css({
	display: 'flex',
	flexDirection: 'column',
	color: '#9F6B00',
	alignItems: 'center',
	animation: `paymentFailedAnimation 700ms ease-out`,
});

const secondaryText = css({
	animation: `paymentFailedAnimation 700ms ease-out`,
	width: '312px',
	paddingInline: 'space.32',
	textAlign: 'center !important',
});

const animatedCanvasBackground = css({
	zIndex: '999 !important',
});

export const Transition = ({
	onTransitionEnd,
}: {
	onTransitionEnd: () => void;
}) => {
	const isDesktop = PlatformUtils.isDesktop();

	const [beginSecondaryTextAnimation, setBeginSecondaryTextAnimation] =
		useState(false);
	const clearTransitionRef = useRef<ReturnType<typeof setTimeout> | null>(
		null,
	);
	const clearSecondaryTransitionRef = useRef<ReturnType<
		typeof setTimeout
	> | null>(null);

	//Safety check to always bring text on DOM
	useEffect(() => {
		clearSecondaryTransitionRef.current = setTimeout(() => {
			setBeginSecondaryTextAnimation(true);
		}, 900);

		clearTransitionRef.current = setTimeout(() => {
			onTransitionEnd();
		}, 2000);

		return () => {
			if (clearSecondaryTransitionRef.current) {
				clearTimeout(clearSecondaryTransitionRef.current);
			}

			if (clearTransitionRef.current) {
				clearTimeout(clearTransitionRef.current);
			}
		};
	}, []);

	return (
		<>
			<div className={`${container}`}>
				<div
					className={header}
					onAnimationEnd={() => {
						if (clearSecondaryTransitionRef.current) {
							clearTimeout(clearSecondaryTransitionRef.current);
						}

						setBeginSecondaryTextAnimation(true);
					}}
				>
					<div>
						<ExclamationMark
							height={isDesktop ? 200 : 205}
							width={isDesktop ? 184 : 189}
						/>
					</div>
					<Text
						textStyle={
							isDesktop ? 'heading.medium' : 'heading.regular'
						}
						marginTop={isDesktop ? 'space.0' : '-space.12'}
					>
						{strings.RETRY_PAYMENT.PAYMENT_FAILED}
					</Text>
				</div>
				<RenderOneOf
					positionalConditions={[beginSecondaryTextAnimation]}
				>
					<Text
						key='secondary-text'
						textStyle={'heading.large'}
						color='semantic.text.grey.2'
						className={secondaryText}
					>
						{strings.RETRY_PAYMENT.SECURED}
					</Text>
					{/** This is dummy to have a space for the transition */}
					<div
						className={css({
							visibility: 'hidden',
						})}
						key='secondary-text-dummy'
					>
						<Text
							textStyle={'heading.large'}
							color='semantic.text.grey.2'
						>
							{strings.RETRY_PAYMENT.SECURED}
						</Text>
					</div>
				</RenderOneOf>
			</div>
			{/* Animated Canvas Background with dynamic colors */}
			<AnimatedCanvasBackground
				className={animatedCanvasBackground}
				colorCombination={'failure'}
			/>
		</>
	);
};
