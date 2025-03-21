import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import riveWASMResource from '@rive-app/canvas/rive.wasm';
import type { RiveFile } from '@rive-app/react-canvas';
import {
	RuntimeLoader,
	useRive,
	useRiveFile,
	useStateMachineInput,
} from '@rive-app/react-canvas';

import { css } from '@headout/pixie/css';

import LoaderFallback from 'Assets/svg/loaderFallback';

import { trackEvent } from 'Utils/analytics';
import { removePageQuery } from 'Utils/urlUtils';

RuntimeLoader.setWasmUrl(riveWASMResource);

const loaderWrapperStyles = css({
	width: '100vw',
	height: '100vh',
	textAlign: 'center',
	position: 'fixed',
	zIndex: '1010000', // select screen bottom bar is 1000
	top: 0,
	left: 0,
	backgroundColor: 'white',
	overflow: 'hidden',
	display: 'flex',
	justifyContent: 'center',
	alignItems: 'center',
});

const RIVE_FILE_PATH =
	'https://cdn-imgix.headout.com/assets/rive/brandRippleLoader.riv';

export const RiveLoader = ({
	toggleLoading,
	riveFile,
}: {
	toggleLoading: (value: boolean) => void;
	riveFile: RiveFile;
}) => {
	const [isClosing, setIsClosing] = useState(false);
	const { rive, RiveComponent } = useRive({
		riveFile,
		stateMachines: 'stateMachine',
		autoplay: true,
	});

	const isClosedInput = useStateMachineInput(
		rive,
		'stateMachine',
		'isClosed',
	);

	useEffect(() => {
		if (!isClosedInput) return;

		let timer2: NodeJS.Timeout;
		const timer = setTimeout(() => {
			setIsClosing(true);
			isClosedInput.fire();
			timer2 = setTimeout(() => {
				toggleLoading(false);
			}, 200);
		}, 1500);

		return () => {
			clearTimeout(timer);
			clearTimeout(timer2);
		};
	}, [isClosedInput]);

	return (
		<>
			<LoaderFallback isClosing={isClosing} />
			<RiveComponent
				style={{
					width: '100%',
					height: '100%',
				}}
			/>
		</>
	);
};

export const RivePageLoader = ({
	closeLoading,
}: {
	closeLoading: (value: boolean) => void;
}) => {
	const router = useRouter();
	const query = router.query;
	const { riveFile, status } = useRiveFile({
		src: RIVE_FILE_PATH,
	});

	const showFallback = riveFile === null || status !== 'success';

	useEffect(() => {
		if (query?.showSplashScreen) removePageQuery('showSplashScreen');
		trackEvent({
			eventName: 'Brand Loader Started',
		});
	}, []);

	if (showFallback)
		return (
			<div className={loaderWrapperStyles}>
				<LoaderFallback />
			</div>
		);
	return (
		<div className={loaderWrapperStyles}>
			<RiveLoader toggleLoading={closeLoading} riveFile={riveFile} />
		</div>
	);
};
