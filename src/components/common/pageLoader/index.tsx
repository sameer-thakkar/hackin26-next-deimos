import React, { useState } from 'react';
import classNames from 'classnames';

import { HOLIDAY_LOADER_GIF } from 'Constants/constants';
import { strings } from 'Constants/strings';

import {
	GIFContainer,
	LoadingText,
	PageLoaderContainer,
	PageLoaderWrapper,
} from './styles';
import { TPageLoaderProps } from './types';

export const GIFLoader = () => {
	return (
		<GIFContainer>
			<img src={HOLIDAY_LOADER_GIF} />
		</GIFContainer>
	);
};

/**
 * Use this component if you wish to cover entire screen with a loader. (it will overlay on top of components)
 * for inline usages, use the Named Import `InlineLoader` from this file instead.
 *
 * @param props.textToDisplay pass this if you wish to override the default loading text (default: 'Loading...')
 * @returns Markup for Full Page Overlay with a centered Loader Animation.
 */
const PageLoader = ({ className = '', textToDisplay }: TPageLoaderProps) => {
	const [showDefaultLoader, setShowDefaultLoader] = useState(true);

	return (
		<PageLoaderContainer
			className={`page-loader ${className}`}
		>
			<PageLoaderWrapper>
				<GIFLoader />
				<LoadingText>
					{textToDisplay ? textToDisplay : strings.LOADING}
				</LoadingText>
			</PageLoaderWrapper>
		</PageLoaderContainer>
	);
};

export default PageLoader;
