'use client';

import { useState } from 'react';
import { useAtomValue } from 'jotai';

import { css, cva } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';

import { dictionaryAtom } from 'State/atoms/dictionary';

import { GIF_LOADER_WHITE_BG_URL } from 'Constants/constants';

const pageLoaderContainer = css({
	width: '100%',
	height: '100vh',
	textAlign: 'center',
	position: 'fixed',
	zIndex: 101, // Header is 100
	top: 0,
	left: 0,
	backgroundColor: 'semantic.surface.light.white',

	'@media (max-width: 768px)': {
		height: '100%',
	},
});

const pageLoaderWrapper = css({
	height: '100%',
	width: '100%',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	justifyContent: 'center',
});

const inlineLodaer = css({
	position: 'relative',
	width: '2.25rem',
	height: '2.25rem',
	display: 'flex',
	opacity: 1,
	visibility: 'visible',
	transition: 'opacity 0.15s',

	'&:after, &:before': {
		content: "''",
		position: 'absolute',
		borderRadius: '100%',
		border: '0.25rem solid',
		borderColor: 'semantic.dividers.light',
		width: '100%',
		height: '100%',
	},

	'&:before': {
		borderTopColor: 'core.primary.purps',
		zIndex: 1,
		animation: 'spinAnimation 1s infinite',
	},
});

const loadingText = css({
	marginTop: '1rem',
	color: 'semantic.text.grey.2',
	textStyle: 'Semantics/UI Label/Regular',

	'@media (max-width: 768px)': {
		textStyle: 'Semantics/UI Label/Medium',
	},
});

const gifContainer = cva({
	base: {
		position: 'relative',
		height: '5.5rem',
		width: '5.5rem',
		transition: 'opacity 0.3s linear',

		'@media only screen and (min-width: 768px)': {
			height: '8rem',
			width: '8rem',
		},
	},
	variants: {
		isLoaded: {
			true: {
				opacity: 1,
			},
			false: {
				opacity: 0,
			},
		},
	},
});

const PageLoader = () => {
	const [isGIFLoaded, setIsGIFLoaded] = useState(false);
	const dictionary = useAtomValue(dictionaryAtom);

	const onLoadComplete = () => {
		setIsGIFLoaded(true);
	};

	return (
		<div className={pageLoaderContainer}>
			<div className={pageLoaderWrapper}>
				<div className={gifContainer({ isLoaded: isGIFLoaded })}>
					{/* NextJS image component does not support gif, hence using <img> element */}
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img
						src={GIF_LOADER_WHITE_BG_URL}
						alt={'Loading'}
						onLoad={onLoadComplete}
					/>
				</div>

				<Conditional if={!isGIFLoaded}>
					<div className={inlineLodaer} />
				</Conditional>
				<div className={loadingText}>{dictionary.LOADING}</div>
			</div>
		</div>
	);
};

export default PageLoader;
