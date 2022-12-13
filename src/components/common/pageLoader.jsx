import React from 'react';
import styled, { keyframes } from 'styled-components';
import PropTypes from 'prop-types';
import { getFontDetailsByLabel } from '@headout/aer';
import classNames from 'classnames';

import { strings } from 'Constants/strings';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const PageLoaderContainer = styled.div`
	width: 100%;
	height: 100vh;
	text-align: center;
	position: fixed;
	z-index: 100; // Header is 99
	top: 0;
	left: 0;
	background-color: #fff;

	@media (max-width: 768px) {
		height: 100%;
		&.more-date-loader {
			position: fixed;
			top: 0;
			left: 0;
			right: 0;
			bottom: 0;
			z-index: 100;
		}
	}
`;

const PageLoaderWrapper = styled.div`
	height: 100%;
	width: 100%;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
`;

const SpinAnimation = keyframes`
	0% {
		transform: rotate(0deg);
	}
	100% {
		transform: rotate(360deg);
	}
`;

export const InlineLoader = styled.div`
	position: relative;
	width: 4.8rem;
	height: 4.8rem;
	display: flex;

	&:after,
	&:before {
		content: '';
		position: absolute;
		border-radius: 100%;
		border: 0.6rem solid ${colors.GREY_DS.G8};
		width: 100%;
		height: 100%;
	}

	&:before {
		border-top-color: ${colors.PURPS};
		z-index: 1;
		animation: ${SpinAnimation} 1s infinite;
	}

	@media (max-width: 768px) {
		width: 3.6rem;
		height: 3.6rem;

		&:after,
		&:before {
			width: 3.6rem;
			height: 3.6rem;
			border-width: 0.4rem;
		}
	}
`;

const LoadingText = styled.div`
	margin-top: 0.6rem;
	margin-left: 0.6rem;
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
	}
`;

const GIFContainer = styled.div`
	position: relative;
	width: 4.8rem;
	height: 4.8rem;
	display: flex;

	@media (max-width: 768px) {
		width: 3.6rem;
		height: 3.6rem;
	}
`;

export const GIFLoader = props => {
	return (
		<GIFContainer>
			<img
				src={
					'https://cdn-imgix-open.headout.com/logo/loader/holiday_animation.gif'
				}
			/>
		</GIFContainer>
	);
};

/**
 * Use this component if you wish to cover entire screen with a loader. (it will overlay on top of components)
 * for inline usages, use the Named Import `InlineLoader` from this file instead.
 *
 * @param props.textToDisplay pass this if you wish to override the defauly loading text (default: 'Loading...')
 * @returns Markup for Full Page Overlay with a centered Loader Animation.
 *
 * NOTE:
 * Replacing Inline Loader with GIF loader for holiday season. To be rolled back in JAN 2023
 */
const PageLoader = ({ className, textToDisplay }) => (
	<PageLoaderContainer
		className={classNames({
			'page-loader': true,
			[className]: !!className,
		})}
	>
		<PageLoaderWrapper>
			<GIFLoader />
			<LoadingText>
				{textToDisplay ? textToDisplay : strings.LOADING}
			</LoadingText>
		</PageLoaderWrapper>
	</PageLoaderContainer>
);

PageLoader.propTypes = {
	className: PropTypes.string,
	textToDisplay: PropTypes.string,
};

export default PageLoader;
