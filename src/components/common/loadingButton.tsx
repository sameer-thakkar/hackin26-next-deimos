/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import LSpan from 'Components/common/localizedTags/localizedSpan';

/* Constants */

/* Typography */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const LoadingButtonContainer = styled.a`
	&.loader-button-container{
		font-size: 10px;
		line-height: 1em;
		border-radius: 0.8em;
		display: flex;
		justify-content: center;
		align-items: center;
		cursor: pointer;
		border: 1px solid ${colors.SLATE_BLACK};
		height: 4.4em;
		padding: 0 1.6em;
		margin: 6.4em auto 0 auto;
		position: relative;
		transform: translateX(-16px);
	}
	&.is-mobile-loading-button{
		margin: 0 auto;
		width: 12em;
	}
	&.margin-adjust{
		transform: translateX(0);
	}
	&.loading-state{
		width: 11.5em;
	}
	.button-text{
		color: ${colors.SLATE_BLACK};
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	}
	&.collection-grid-show-more{
		margin-bottom: 4.8em;
	}
	.spinning-loader {
		position: absolute;
		left: 50%;
		transform: translateX(-50%);
		width: 2em;
		height: 2em;
		margin: auto;
	}

	.spinning-loader:before,
	.spinning-loader:after {
		content: '';
		position: absolute;
		width: 100%;
		height: 100%;
		border-radius: 100%;
		border: 0.3em solid transparent;
		border-top-color: ${colors.GREY['E2']};
	}

	.spinning-loader:before {
		z-index: 100;
		animation: spin 1s infinite;
	}

	.spinning-loader:after {
		border: 0.3em solid ${colors.SLATE_BLACK};
	}

	@keyframes spin
	{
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
	);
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
