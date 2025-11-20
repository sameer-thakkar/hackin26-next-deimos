import { css } from '@headout/pixie/css';
import type { SystemStyleObject } from '@headout/pixie/types';

import LoaderFallback from 'Assets/svg/loaderFallback';
import SvgAnimatedLoader from 'Assets/svg/svgAnimatedLoader';

const loaderWrapperStyles = (zIndex: number) =>
	css.raw({
		width: '100vw',
		height: 'calc(var(--1dvh, 1vh) * 100)',
		maxHeight: 'calc(var(--1dvh, 1vh) * 100)',
		'@supports (height: 100dvh)': {
			height: '100dvh',
			maxHeight: '100dvh',
		},
		textAlign: 'center',
		position: 'fixed',
		zIndex: zIndex,
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		backgroundColor: 'white',
		overflow: 'hidden',
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',
		opacity: '1',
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
	onClose,
	className,
	zIndex = 1001, // select screen bottom bar is 1000
}: {
	onClose?: () => void;
	className?: SystemStyleObject;
	zIndex?: number;
}) => (
	<div
		className={css(loaderWrapperStyles(zIndex), className)}
		onTransitionEnd={onClose}
		data-qa-marker='qaid-page-loader'
	>
		<LoaderFallback />
		<SvgAnimatedLoader />
	</div>
);
