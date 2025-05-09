import { useEffect, useRef, useState } from 'react';

import { Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import RenderOneOf from 'Components/common/renderOneOf';

import { ExclamationMark } from 'Assets/svg/paymentRetry';

import { strings } from 'Constants/strings';

const container = css({
	height: '100svh',
	width: '100%',
	backgroundColor: 'semantic.cta.white',
	display: 'flex',
	justifyContent: 'center',
	alignItems: 'center',
	flexDirection: 'column',
	gap: 'space.8',
	position: 'absolute',
	top: 0,
	zIndex: 102,
});

const header = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.8',
	color: '#9F6B00',
	alignItems: 'center',
	animation: `paymentFailedAnimation 700ms ease-out`,
});

const secondaryText = css({
	animation: `paymentFailedAnimation 700ms ease-out`,
});

export const Transition = ({
	onTransitionEnd,
}: {
	onTransitionEnd: () => void;
}) => {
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
					<ExclamationMark />
				</div>
				<Text textStyle='Semantics/Heading/Small'>
					{strings.RETRY_PAYMENT.PAYMENT_FAILED}
				</Text>
			</div>
			<RenderOneOf positionalConditions={[beginSecondaryTextAnimation]}>
				<Text
					key='secondary-text'
					textStyle='Semantics/Heading/Regular'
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
						textStyle='Semantics/Heading/Regular'
						color='semantic.text.grey.2'
					>
						{strings.RETRY_PAYMENT.SECURED}
					</Text>
				</div>
			</RenderOneOf>
		</div>
	);
};
