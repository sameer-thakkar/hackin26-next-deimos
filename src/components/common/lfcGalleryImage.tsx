// @ts-nocheck
import React from 'react';
import FutureImage, { ImageProps } from 'next/image';
import styled from 'styled-components';

interface IImageProps extends Omit<ImageProps, 'src' | 'width' | 'height'> {
	url: string;
	mobileUrl?: string;
	aspectRatio?: string;
	format?: string;
	attribution?: string;
	autoCrop?: boolean;
	addDarkOverlay?: boolean;
	width?: number | string;
	height?: number | string;
	imageId?: string;
	fitCrop?: boolean;
	cropMode?:
		| 'top'
		| 'bottom'
		| 'left'
		| 'right'
		| 'faces'
		| 'focalpoint'
		| 'edges'
		| 'entropy'
		| '';
	fill?: boolean;
	blurFill?: boolean;
	fetchPriority?: 'high' | 'low' | 'auto';
}

const Wrapper = styled.div`
	position: relative;
	height: 100%;
	width: 100%;
	.tooltip {
		position: absolute;
		bottom: 8px;
		right: 8px;
		width: 100%;
		display: grid;
		justify-items: right;
		.content {
			position: absolute;
			max-width: 200px;
			top: calc(50% - 4px);
			right: 32px;
			transform: translateY(-50%);
			z-index: 1;
			font-size: 80%;
		}
	}
`;

const attachQueryParam = (
	url: string,
	queryString: string,
	replaceExistingParams = false,
) => {
	if (url.includes('?')) {
		if (replaceExistingParams) {
			return `${url.split('?')[0]}?${queryString}`;
		}
		return `${url}&${queryString}`;
	}
	return `${url}?${queryString}`;
};

const generateImageImgixUrl = (
	format: string,
	url: string,
	width: number | string,
	height: number | string,
	quality: number | string,
	aspectRatio: string,
	autoCrop: boolean,
	cropMode: string,
	addDarkOverlay: boolean,
	fitCrop: boolean,
	blurFill: boolean,
): string => {
	if (!url) {
		// @ts-expect-error TS(2322): Type 'null' is not assignable to type 'string'.
		return null;
	}

	if (url?.includes('nocompress')) {
		return url?.split('?')?.[0];
	}

	if (format === 'gif') return url;

	const imigxOptionsQueryParams = new URLSearchParams(),
		extractedRect = /rect=[\d,.]*/.exec(url);

	imigxOptionsQueryParams.set('auto', 'compress');
	imigxOptionsQueryParams.set('auto', 'format');

	if (width) imigxOptionsQueryParams.set('w', `${Number(width) * 1.5}`);
	if (height) imigxOptionsQueryParams.set('h', `${Number(height) * 1.5}`);
	if (quality) imigxOptionsQueryParams.set('q', `${Number(quality)}`);

	imigxOptionsQueryParams.set('fit', 'fit');

	if (aspectRatio) {
		imigxOptionsQueryParams.set('ar', `${aspectRatio}`);
		imigxOptionsQueryParams.set('fit', 'crop');
	}

	if (autoCrop) {
		imigxOptionsQueryParams.set('crop', 'faces');
		imigxOptionsQueryParams.delete('fit');
	}

	if (cropMode) {
		imigxOptionsQueryParams.set('crop', cropMode);
		imigxOptionsQueryParams.delete('fit');
	}

	if (fitCrop) {
		imigxOptionsQueryParams.set('fit', 'crop');
	}

	//TODO - revert after showpage revamp
	if (blurFill) {
		imigxOptionsQueryParams.set('fill', 'blur');
		imigxOptionsQueryParams.set('fit', 'fill');
	}

	if (addDarkOverlay) {
		imigxOptionsQueryParams.set('exp', '-10');
	}

	return attachQueryParam(
		url,
		`${imigxOptionsQueryParams.toString()}${
			extractedRect ? `&${extractedRect}` : ''
		}`,
		true,
	);
};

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
  </svg>
`;

const toBase64 = (str: any) =>
	typeof window === 'undefined'
		? Buffer.from(str).toString('base64')
		: window.btoa(str);

const getBlurDataUrl = (width: number, height: number) => {
	return `data:image/svg+xml;base64,${toBase64(
		getShimmerStringSVGMarkup(width, height),
	)}`;
};

const LfcGalleryImage: React.FC<IImageProps> = ({
	url,
	width,
	height,
	quality = 75,
	imageId = '',
	fill = false,
	aspectRatio,
	format = 'webp',
	priority = false,
	alt = '',
	className = '',
	mobileUrl,
	attribution = '',
	autoCrop = true,
	cropMode = '',
	addDarkOverlay,
	onClick,
	fitCrop = false,
	blurFill = false,
	layout = undefined,
	objectFit,
	fetchPriority = 'auto',
}) => {
	let calculatedWidth = width,
		calculatedHeight = height,
		mobileImageSrc,
		defaultImageSrc,
		blurDataUrl,
		fillImageProp = fill;

	if (aspectRatio) {
		const [widthRatio, heightRatio] = aspectRatio.split(':').map(Number);
		if (width && !height)
			calculatedHeight = Number(width) * (heightRatio / widthRatio);
		if (height && !width)
			calculatedWidth = Number(height) * (widthRatio / heightRatio);
	}

	mobileImageSrc = generateImageImgixUrl(
		format,
		// @ts-expect-error TS(2345): Argument of type 'string | undefined' is not assig... Remove this comment to see the full error message
		mobileUrl,
		calculatedWidth,
		calculatedHeight,
		quality,
		aspectRatio,
		autoCrop,
		cropMode,
		addDarkOverlay,
		fitCrop,
		blurFill,
	);

	defaultImageSrc = generateImageImgixUrl(
		format,
		url,
		// @ts-expect-error TS(2345): Argument of type 'string | number | undefined' is ... Remove this comment to see the full error message
		calculatedWidth,
		calculatedHeight,
		quality,
		aspectRatio,
		autoCrop,
		cropMode,
		addDarkOverlay,
		fitCrop,
		blurFill,
	);

	blurDataUrl = getBlurDataUrl(
		Number(calculatedWidth),
		Number(calculatedHeight),
	);

	if (!defaultImageSrc?.length) {
		return null;
	}

	if (fill || (!calculatedHeight && !calculatedWidth)) {
		fillImageProp = true;
	}

	return (
		<Wrapper className={`image-wrap ${className}`} onClick={onClick}>
			<FutureImage
				className={imageId}
				src={defaultImageSrc}
				data-srcset={`${
					mobileUrl ? mobileImageSrc + ' 768w,' : ''
				}${defaultImageSrc}`}
				// @ts-expect-error TS(2322): Type 'number | null' is not assignable to type 'st... Remove this comment to see the full error message
				width={fillImageProp ? null : Number(calculatedWidth)}
				// @ts-expect-error TS(2322): Type 'number | null' is not assignable to type 'st... Remove this comment to see the full error message
				height={fillImageProp ? null : Number(calculatedHeight)}
				layout={fillImageProp ? 'fill' : layout}
				alt={alt}
				placeholder={'blur'}
				blurDataURL={blurDataUrl}
				priority={priority}
				objectFit={objectFit}
				unoptimized // We use IMGIX, which does all the optimisation required. Letting Next process images will add to TTFB.
				fetchpriority={fetchPriority}
			/>
		</Wrapper>
	);
};

export default LfcGalleryImage;
