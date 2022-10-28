import React from 'react';
import NextImage, { ImageProps } from 'next/image';
import { useAmp } from 'next/amp';
import { captureMessage } from '@sentry/nextjs';
import { imgixLoader, makeIMGIXUrl, sanitiseImageUrl } from 'Utils/imageUtils';
import { SENTRY_ERROR_MESSAGES } from 'Constants/constants';

const getShimmerStringSVGMarkup = (w = 160, h = 100) => `
<svg width="${w}" height="${h}" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
  <defs>
    <linearGradient id="g">
      <stop stop-color="#e6e5e5" offset="20%" />
      <stop stop-color="#f9f7f78c" offset="50%" />
      <stop stop-color="#e6e5e5" offset="100%" />
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="#e6e5e5" />
  <rect id="r" width="${w * 0.567375887}" height="${h}" fill="url(#g)" />
  <animate xlink:href="#r" attributeName="x" from="-${w}" to="${w}" dur="1s" repeatCount="indefinite"  />
</svg>`;

const toBase64 = str =>
	typeof window === 'undefined'
		? Buffer.from(str).toString('base64')
		: window.btoa(str);

interface CustomImageProps extends ImageProps {
	density?: number;
	height?: number;
	width?: number;
	useImg?: boolean;
}

const Image = ({
	height,
	width,
	src,
	density,
	layout,
	alt: altText,
	priority,
	useImg = false, // TODO: Get rid of useImg prop once NextJS removes wrappers for images. (feature is currently in Beta)
	...otherProps
}: CustomImageProps) => {
	const isAmp = useAmp();
	const sanitsedUrl = sanitiseImageUrl({ url: src });
	let [finalUrl] = sanitsedUrl?.split('?') ?? [];
	finalUrl = makeIMGIXUrl({ height, width, url: finalUrl, density });
	const isKnownSource = /imgix|images\.prismic/.test(finalUrl);

	React.useEffect(() => {
		const isAcceptableUnkownSource = /blog\/wp-content/.test(finalUrl);
		if (!isKnownSource && !isAcceptableUnkownSource) {
			captureMessage(SENTRY_ERROR_MESSAGES.UNKNOWN_IMAGE_SRC_RENDERED, {
				extra: {
					pageUrl: window.location.href,
					src,
					finalUrl,
				},
			});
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

	return (
		<NextImage
			width={layout === 'fill' ? null : width}
			height={layout === 'fill' ? null : height}
			loader={imgixLoader}
			src={finalUrl}
			layout={layout}
			alt={altText || ''}
			placeholder={!priority ? 'blur' : 'empty'}
			blurDataURL={`data:image/svg+xml;base64,${toBase64(
				getShimmerStringSVGMarkup(width, height),
			)}`}
			css={{
				filter: 'unset !important',
			}}
			priority={priority} // disables lazy load,
			unoptimized // We use IMGIX, which does all the optimisation required. Letting Next process images will add to TTFB.
			{...otherProps}
		/>
	);
};

export default Image;
