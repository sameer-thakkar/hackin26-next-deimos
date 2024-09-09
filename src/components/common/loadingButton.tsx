import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const LoadingButtonContainer = styled.a`
	&.loader-button-container {
		border-radius: 0.5rem;
		display: flex;
		justify-content: center;
		align-items: center;
		cursor: pointer;
		border: 1px solid ${colors.GREY_DS.G2};
		height: 3rem;
		padding: 0.6875rem 2.5rem 0.8125rem;
		margin: 2.5rem auto 0;
		position: relative;
	}

	&.is-mobile-loading-button {
		margin: 0 auto;
		width: calc(100vw - 3rem);
	}

	&.margin-adjust {
		transform: translateX(0);
	}

	&.loading-state {
		width: 7.1875rem;
	}

	.button-text {
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)};
	}

	&.collection-grid-show-more {
		margin-bottom: 2rem;
	}

	.spinning-loader {
		position: absolute;
		left: 50%;
		transform: translateX(-50%);
		width: 1.25rem;
		height: 1.25rem;
		margin: auto;
	}

	.spinning-loader:before,
	.spinning-loader:after {
		content: '';
		position: absolute;
		width: 100%;
		height: 100%;
		border-radius: 100%;
		border: 0.1875rem solid transparent;
		border-top-color: ${colors.GREY['E2']};
	}

	.spinning-loader:before {
		z-index: 100;
		animation: spin 1s infinite;
	}

	.spinning-loader:after {
		border: 0.1875rem solid ${colors.SLATE_BLACK};
	}

	@keyframes spin {
		0% {
			-webkit-transform: rotate(0deg);
			-ms-transform: rotate(0deg);
			-o-transform: rotate(0deg);
			transform: rotate(0deg);
		}
		100% {
			-webkit-transform: rotate(360deg);
			-ms-transform: rotate(360deg);
			-o-transform: rotate(360deg);
			transform: rotate(360deg);
		}
	}
`;

interface Props {
	onClick?: any;
	text?: string;
	isLoading?: boolean;
	nextPageUrl?: string;
	classNames?: string;
}

const LoadingButton = (props: Props) => {
	const { isLoading, text, onClick, nextPageUrl, classNames } = props;
	return (
		<LoadingButtonContainer
			href={nextPageUrl}
			className={classNames}
			onClick={onClick}
			role='button'
		>
			{isLoading ? (
				<div className={'spinning-loader'} />
			) : (
				<LSpan className={'button-text'}>{text}</LSpan>
			)}
		</LoadingButtonContainer>
	);
};

LoadingButton.defaultProps = {
	className: '',
};

export default LoadingButton;
