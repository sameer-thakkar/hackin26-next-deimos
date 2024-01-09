import React from 'react';

import Conditional from 'Components/common/conditional';
import {
	GIFContainer,
	InlineLoader,
	LoadingText,
	PageLoaderContainer,
	PageLoaderWrapper,
} from 'Components/common/pageLoader/styles';
import type { TPageLoaderProps } from 'Components/common/pageLoader/types';

/**
 * keeping this for any more gif based loader changes.
 * @returns gif loader
 */
export const GIFLoader = (gif: string, alt?: string) => {
	return (
		<GIFContainer>
			<img src={gif} alt={alt} />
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
				<InlineLoader />
				<Conditional if={textToDisplay}>
					<LoadingText>{textToDisplay}</LoadingText>
				</Conditional>
			</PageLoaderWrapper>
		</PageLoaderContainer>
	);
};

export default PageLoader;
