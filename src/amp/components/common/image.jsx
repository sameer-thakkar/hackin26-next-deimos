import React from 'react';
import PropTypes from 'prop-types';
import { CDN_IMGIX_BASE_SERVER } from 'Constants/constants';

const Image = ({ url, width, height, layout }) => {
	const isImgixOrS3Url = /(imgix|s3)/.test(url);
	/* eslint-disable jsx-a11y/img-has-alt */
	if (!isImgixOrS3Url)
		return <amp-img src={url} layout={layout || 'responsive'} />;
	const strippedUrl = url ? url.split('?')[0] : '';
	const cdnUrl = strippedUrl.replace(
		'headout-s3.imgix.net',
		CDN_IMGIX_BASE_SERVER,
	);
	const makeUrl = (density = 1.5, format = 'pjpg') => {
		const w = width ? `&w=${width * density}` : '';
		const h = height ? `&h=${height * density}` : '';
		return `${cdnUrl}?auto=compress&fm=${format}${w}${h}&crop=faces&fit=min`;
	};
	return (
		<amp-img
			width={width || 'auto'}
			height={height}
			layout={layout || 'responsive'}
			src={makeUrl()}
		/>
	);
	/* eslint-enable jsx-a11y/img-has-alt */
};

Image.propTypes = {
	url: PropTypes.string.isRequired,
	width: PropTypes.number,
	height: PropTypes.number,
	layout: PropTypes.string,
	className: PropTypes.string,
};

export default Image;
