import React from 'react';

import Conditional from 'Components/common/conditional';
import {
	GIFContainer,
	LoadingText,
	PageLoaderContainer,
	PageLoaderWrapper,
} from 'Components/common/pageLoader/styles';
import type { TPageLoaderProps } from 'Components/common/pageLoader/types';

import { HOLIDAY_LOADER_GIF } from 'Constants/constants';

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
	return (
		<PageLoaderContainer className={`page-loader ${className}`}>
			<PageLoaderWrapper>
				<GIFLoader />
				<Conditional if={textToDisplay}>
					<LoadingText>{textToDisplay}</LoadingText>
				</Conditional>
			</PageLoaderWrapper>
		</PageLoaderContainer>
	);
};

export default PageLoader;
