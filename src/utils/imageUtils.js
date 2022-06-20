import { CDN_IMGIX_BASE_SERVER } from 'Constants/constants';

// Some Imgix URls being called have prefxied Query Params. Remove them.
export const getSanitizedImgixUrl = url => {
	return url ? url.split('?')[0] : '';
};

/**
 * Imgixify the url based on image tag/view width and height
 */
export const getImgixImageUrlFixed = ({ url, width, height, compression }) => {
	const urlCopy = getSanitizedImgixUrl(url).replace(
		'headout-s3.imgix.net',
		CDN_IMGIX_BASE_SERVER,
	);
	const w = width ? `&w=${width * 1.5}` : '';
	const h = height ? `&h=${height * 1.5}` : '';
	if (compression) {
		return `${urlCopy}?q=${compression}&fm=pjpg${w}${h}&fit=min&crop=faces`;
	}
	return `${urlCopy}?auto=compress&fm=pjpg${w}${h}&fit=min&crop=faces`;
};

// Add the Suffix to Image Url for imgix images
export const getImgixCompressedImageUrl = url => {
	const urlCopy = getSanitizedImgixUrl(url).replace(
		/cdn-s3.headout.com|headout-s3.imgix.net/,
		CDN_IMGIX_BASE_SERVER,
	);
	return `${urlCopy}?auto=compress&fit=min&fm=pjpg`;
};

export const getImgixUrl = ({
	url,
	height = null,
	width = null,
	quality = 100,
}) => {
	// @Note - Weird why do we even have reference on headout-s3.imgix.net.
	const urlCopy =
		url && url.indexOf('.gif') === -1
			? getSanitizedImgixUrl(url).replace(
					/cdn-s3.headout.com|headout-s3.imgix.net/,
					CDN_IMGIX_BASE_SERVER,
			  )
			: url;
	return `${urlCopy}?auto=format&h=${height || ''}&w=${
		width || ''
	}&crop=faces&fit=min&fm=jpeg&q=${quality || ''}`;
};

// Add the Suffix to Image Url for imgix images
export const getImgixImageUrl = url => {
	return getImgixImageUrlFixed({ url, width: 336, height: 210 });
};

export const getImgixCarouselImageUrl = url => {
	return getImgixImageUrlFixed({ url, width: 560, height: 321 });
};

export const getImgixCategoryCardImageUrl = url => {
	return getImgixImageUrlFixed({ url, width: 266, height: 160 });
};

export const getCityCardImgixImageUrl = url => {
	return getImgixImageUrlFixed({ url, width: 235, height: 138 });
};

export const getMidasProductImageUrl = url => {
	return getImgixImageUrlFixed({ url, width: 512, height: 340 });
};

export const getLargerFacebookImage = (width, height, imageUrl) => {
	const regex = /\?type=large/g;
	const subst = `?width=${width}&height=${height}`;
	return imageUrl.replace(regex, subst);
};

export const formatImageUrl = (url, queryString = '') =>
	`https:${url?.replace('https:', '')}${
		queryString ? `?${queryString}` : ''
	}`;
