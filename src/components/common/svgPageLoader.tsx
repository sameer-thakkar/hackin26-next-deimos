import { css } from '@headout/pixie/css';

import LoaderFallback from 'Assets/svg/loaderFallback';
import SvgAnimatedLoader from 'Assets/svg/svgAnimatedLoader';

const loaderWrapperStyles = (isClosing?: boolean) =>
	css({
		width: '100vw',
		height: '100vh',
		textAlign: 'center',
		position: 'fixed',
		zIndex: '1001', // select screen bottom bar is 1000
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		backgroundColor: 'white',
		overflow: 'hidden',
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',
		opacity: isClosing ? '0' : '1',
		transition: 'opacity 200ms cubic-bezier(.42, 0, .58, 1)',
	});

export const rotateSvgPageLoaderGroup = {
	'0%': {
		transform: 'rotate(0deg)',
	},
	'100%': {
		transform: 'rotate(360deg)',
	},
};

export const rotateSvgPageLoaderDashOffset = {
	'0%': {
		strokeDashoffset: '270',
	},
	'100%': {
		strokeDashoffset: '-210',
	},
};

export const SvgLoader = ({
	isClosing,
	onClose,
	localisedContent,
}: {
	isClosing?: boolean;
	onClose?: () => void;
	localisedContent?: string;
}) => (
	<div className={loaderWrapperStyles(isClosing)} onTransitionEnd={onClose}>
		<LoaderFallback
			isClosing={isClosing}
			localisedString={localisedContent || 'powered by'}
		/>
		<SvgAnimatedLoader />
	</div>
);
