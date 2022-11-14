import React from 'react';
import NextFutureImage from 'next/future/image';
import { useAmp } from 'next/amp';
import { captureMessage } from '@sentry/nextjs';
import { imgixLoader, makeIMGIXUrl, sanitiseImageUrl } from 'Utils/imageUtils';
import { SENTRY_ERROR_MESSAGES } from 'Constants/constants';
import { CustomImageProps } from './interface';

import {
	getLayoutAssociatedFutureImageStyle,
	getShimmerStringSVGMarkup,
	toBase64,
} from './util';
import { logToPaperTrailFromBrowser } from 'Utils/logUtils';

const Image: React.FC<CustomImageProps> = ({
	height,
	width,
	src,
	density,
	fill,
	alt: altText,
	layout,
	priority,
	useImg = false, // TODO: Get rid of useImg prop once NextJS removes wrappers for images. (feature is currently in Beta)
	style = {},
	...otherProps
}) => {
	const isAmp = useAmp();
	const sanitizedUrl = sanitiseImageUrl({ url: src });
	let [finalUrl] = sanitizedUrl?.split('?') ?? [];
	let blurDataURL: string;
	let futureImageStyle = style;
	finalUrl = makeIMGIXUrl({ height, width, url: finalUrl, density });
	const isKnownSource = /imgix|images\.prismic/.test(finalUrl);

	React.useEffect(() => {
		const isAcceptableUnkownSource = /blog\/wp-content/.test(finalUrl);
		if (!isKnownSource && !isAcceptableUnkownSource) {
			logToPaperTrailFromBrowser(
				SENTRY_ERROR_MESSAGES.UNKNOWN_IMAGE_SRC_RENDERED,
				{
					extra: {
						pageUrl: window.location.href,
						src,
						finalUrl,
					},
				},
			);
		}
	}, []);

	if (!finalUrl) return null;

	if (isAmp) {
		return (
			<amp-img
				src={finalUrl}
				height={height}
				width={width}
				alt={altText}
				layout={layout}
			/>
		);
	}

	if (!isKnownSource || useImg) {
		return (
			<picture>
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img
					src={finalUrl}
					alt={altText}
					{...otherProps}
					loading={!priority ? 'lazy' : null}
				/>
			</picture>
		);
	}

	if (!finalUrl) return null;

	blurDataURL = `data:image/svg+xml;base64,${toBase64(
		getShimmerStringSVGMarkup(width, height),
	)}`;
	futureImageStyle = {
		...futureImageStyle,
		...getLayoutAssociatedFutureImageStyle(layout),
	};

	return (
		<NextFutureImage
			width={fill ? null : width}
			height={fill ? null : height}
			// fill={fill}
			loader={imgixLoader}
			src={finalUrl}
			alt={altText || ''}
			placeholder={!priority ? 'blur' : 'empty'}
			blurDataURL={blurDataURL}
			css={{
				filter: 'unset !important',
			}}
			style={futureImageStyle}
			priority={priority} // disables lazy load,
			unoptimized // We use IMGIX, which does all the optimisation required. Letting Next process images will add to TTFB.
			{...otherProps}
		/>
	);
};

export default Image;
