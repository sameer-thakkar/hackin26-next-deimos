import React, { useEffect, useRef, useState } from 'react';
import { write } from 'store/storages/localStorage';

import { FLUFFY_LOCAL_STORAGE_KEYS } from 'Utils/sendbirdUtils';

import { FLUFFY_LOTTIE } from 'Constants/constants';

import Conditional from '../conditional';

// eslint-disable-next-line import/extensions
import FluffyWaveLottieData from './assets/lottie/FluffyWave.json';
import { ChevronDown } from './assets/svgs/ChevronDown';
import { RestingFAB } from './assets/svgs/RestingFab';
import { SBFabAnimationHandlerWrapper } from './styles';

const RESTING_FAB_ICON_DIMENSION = 45;
const CHEVRON_DOWN_ICON_DIMENSION = 24;

interface IFabAnimationHandler {
	isDesktop: boolean;
	isSendbirdOverlayOpen: boolean;
	isAnimationAlreadyShown: boolean;
	closeFluffyIntroBubble: () => void;
}

export const SendbirdFabAnimationHandler: React.FC<
	IFabAnimationHandler
> = props => {
	const {
		isDesktop,
		isSendbirdOverlayOpen,
		isAnimationAlreadyShown,
		closeFluffyIntroBubble,
	} = props;
	const lottieContainerRef = useRef<HTMLDivElement>(null);
	const [lottieInstance, setLottieInstance] = useState<any>(null);

	useEffect(() => {
		if (!lottieContainerRef.current || lottieInstance) {
			return;
		}

		if (isAnimationAlreadyShown) return;

		let firstAnimation: any = null;
		let secondAnimation: any = null;
		import('lottie-web').then(lottie => {
			/**
			 * Setting up first animation
			 */
			firstAnimation = lottie.default.loadAnimation({
				renderer: 'svg',
				rendererSettings: { preserveAspectRatio: 'xMidYMid' },
				loop: 1,
				autoplay: true,
				animationData: FluffyWaveLottieData,
				container: lottieContainerRef.current!,
			});

			const fetchAndPlaySecondAnimation = async () => {
				try {
					const secondAnimationResponse = await fetch(
						FLUFFY_LOTTIE.ICON_URL,
					);
					const secondAnimationJSON =
						await secondAnimationResponse.json();

					if (secondAnimationJSON) {
						firstAnimation.destroy();

						/**
						 * Setting up second animation
						 */
						secondAnimation = lottie.default.loadAnimation({
							renderer: 'svg',
							rendererSettings: {
								preserveAspectRatio: 'xMidYMid',
							},
							loop: false,
							autoplay: true,
							animationData: secondAnimationJSON,
							container: lottieContainerRef.current!,
						});

						secondAnimation.addEventListener('complete', () => {
							if (closeFluffyIntroBubble) {
								closeFluffyIntroBubble();
							}
						});

						setLottieInstance(secondAnimation);
						write(
							FLUFFY_LOCAL_STORAGE_KEYS.ANIMATION_SHOWN,
							JSON.stringify(true),
						);
					}
				} catch (error) {
					//do nothing
				}
			};

			if (firstAnimation) {
				/**
				 * When the first animation completes,
				 * We fetch the lottie file and only then play the second one
				 */
				firstAnimation.addEventListener('complete', () => {
					fetchAndPlaySecondAnimation();
				});
				setLottieInstance(firstAnimation);
			}
		});
		return () => {
			if (firstAnimation) {
				firstAnimation.removeEventListener('complete');
				firstAnimation.destroy();
			}

			if (secondAnimation) {
				secondAnimation.removeEventListener('complete');
				secondAnimation.destroy();
			}
		};
	}, []);

	return (
		<SBFabAnimationHandlerWrapper
			$isOverlayOpen={isSendbirdOverlayOpen && isDesktop}
		>
			<Conditional if={isDesktop}>
				<ChevronDown
					width={CHEVRON_DOWN_ICON_DIMENSION}
					height={CHEVRON_DOWN_ICON_DIMENSION}
					className='chevron-down-icon-svg'
				/>
			</Conditional>
			<div className='resting-fab-icon-container'>
				{isAnimationAlreadyShown ? (
					<RestingFAB
						height={RESTING_FAB_ICON_DIMENSION}
						width={RESTING_FAB_ICON_DIMENSION}
					/>
				) : (
					<div className='mascot-lottie' ref={lottieContainerRef} />
				)}
			</div>
		</SBFabAnimationHandlerWrapper>
	);
};
