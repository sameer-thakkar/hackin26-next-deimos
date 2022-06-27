import React from 'react';
import styled, { keyframes } from 'styled-components';
import PropTypes from 'prop-types';
import { getFontDetailsByLabel } from '@headout/aer';
import classNames from 'classnames';

import { strings } from 'Constants/strings';
import TYPE_LABELS from 'Static/typography/labels';
import Conditional from 'Components/common/conditional';
import colors from 'Static/typography/colors';

const PageLoaderContainer = styled.div`
	width: 100%;
	height: ${({ height }) =>
		height
			? typeof height === 'number'
				? `${height}px`
				: height
			: '100vh'};
	text-align: center;
	position: relative;
	background-color: #fff;

	&.overlay {
		position: fixed;
		z-index: 99;
	}

	@media (max-width: 768px) {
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

const Spinner = styled.div`
	position: relative;
	${({ isPromoCodeLoader }) =>
		isPromoCodeLoader
			? `width: 4rem;
			height: 4rem;
			display: flex;
			justify-content: center;
			align-items: center;`
			: `width: 4.8rem;
			height: 4.8rem;`}
	&:after,
	&:before {
		content: '';
		position: absolute;
		border-radius: 100%;
		border: 0.6rem solid transparent;
		${({ isPromoCodeLoader }) =>
			isPromoCodeLoader
				? `width: 4rem;
			height: 4rem;
			border-top-color: ${colors.GREY_DS.G2};`
				: `width: 4.8rem;
			height: 4.8rem; 
			top: -0.6rem;
			left: -0.6rem; 
			border-top-color: ${colors.PURPS};`}
	}

	&:before {
		z-index: 100;
		animation: ${SpinAnimation} 1s infinite;
	}

	&:after {
		border: 0.6rem solid ${colors.GREY_DS.G8};
	}

	@media (max-width: 768px) {
		width: 3.6rem;
		height: 3.6rem;

		&:after,
		&:before {
			top: -0.4rem;
			left: -0.4rem;
			width: 3.6rem;
			height: 3.6rem;
			border-width: 0.4rem;
		}
	}
`;

const LoadingText = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
`;

const PageLoader = ({
	className,
	textToDisplay,
	shouldOverlay = false,
	height = null,
	isPromoCodeLoader = false,
}) => (
	<PageLoaderContainer
		className={classNames({
			'page-loader': true,
			[className]: !!className,
			overlay: shouldOverlay,
		})}
		height={height}
	>
		<PageLoaderWrapper>
			<Spinner isPromoCodeLoader={isPromoCodeLoader} />
			<Conditional if={!isPromoCodeLoader}>
				<LoadingText>
					{textToDisplay ? textToDisplay : strings.LOADING}
				</LoadingText>
			</Conditional>
		</PageLoaderWrapper>
	</PageLoaderContainer>
);

PageLoader.propTypes = {
	className: PropTypes.string,
	textToDisplay: PropTypes.string,
	shouldOverlay: PropTypes.bool,
};

export default PageLoader;
