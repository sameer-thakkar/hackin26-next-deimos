import React from 'react';
import ImgixClient from 'imgix-core-js';
import LazyLoad from 'react-lazyload';

let client = new ImgixClient({
	domain: 'headout-web.imgix.net',
	secureURLToken: process.env.NEXT_PUBLIC_IMGIX_TOKEN,
});

const makeUrl = ({ url, format, width, height }) => {
	return client.buildURL(url, {
		auto: 'compress',
		fit: 'min',
		fm: format,
		...(width && { w: width * 1.5 }),
		...(height && { h: height * 1.5 }),
	});
};

const Image: React.FC<{
	url: string;
	alt: string;
	lazyload?: boolean;
	width?: number;
	height?: number;
}> = ({ url, alt, lazyload = true, width, height }) => {
	const imageElement = (
		<picture>
			<source
				type='image/webp'
				srcSet={makeUrl({ url, format: 'webp', width, height })}
			/>
			<img
				src={makeUrl({ url, format: 'pjpg', width, height })}
				alt={alt}
			/>
		</picture>
	);

	if (!lazyload) return imageElement;

	return <LazyLoad height={height}>{imageElement}</LazyLoad>;
};

export default Image;
