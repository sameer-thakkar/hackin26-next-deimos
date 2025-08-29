import type { ReactChild, ReactElement } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { ErrorMessage } from './errorMessage';
import { useTrackErrorEvent } from './useTrackErrorEvent';

export const LABEL_BUFFER = 44;

export const Layout = styled.div`
	display: flex;
	flex-direction: column;
	gap: 2px;
	width: 100%;
`;

export const Container = styled.div<{
	$errored: boolean;
	$hasIcon: boolean;
	$multiLineLabel: boolean;
	$hasValue: boolean;
	$isFocused: boolean;
}>`
	position: relative;
	width: 100%;
	height: ${({ $multiLineLabel }) => ($multiLineLabel ? '4.5rem' : '3.5rem')};

	& > input {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
		outline: none;
		color: ${colors.GREY_DS.G2};
		caret-color: ${colors.PURPS_DARK};
		width: 100%;
		height: inherit;
		padding: 1.5rem 0.75rem 0.5rem;
		padding-top: ${({ $multiLineLabel }) =>
			$multiLineLabel ? '2.75rem' : '1.5rem'};
		border: 1px solid;
		border-radius: 8px;
		background-color: ${colors.WHITE};
		border-color: ${({ $errored }) =>
			$errored ? colors.WARNING_RED : colors.GREY.E2};
		${({ $hasIcon }) => $hasIcon && 'padding-right: 2.5rem;'};

		& + label {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
			position: absolute;
			color: ${colors.GREY['66']};
			top: 0;
			left: 0;
			pointer-events: none;
			display: -webkit-box;
			-webkit-line-clamp: ${({ $multiLineLabel }) =>
				$multiLineLabel ? 2 : 1};
			-webkit-box-orient: vertical;
			overflow: hidden;
			transition: all 200ms cubic-bezier(0.455, 0.03, 0.515, 0.955);
			width: 85%;
			max-width: 330px;
			transform: ${({ $multiLineLabel }) =>
				`translate(0.75rem, ${$multiLineLabel ? '1rem' : '1.125rem'})`};
		}

		&:-webkit-autofill,
		&:-webkit-autofill:hover,
		&:-webkit-autofill:focus,
		&:-webkit-autofill:active {
			-webkit-background-clip: text !important;
			background-clip: text !important;
		}

		&:focus {
			border-color: ${({ $errored }) =>
				$errored ? colors.WARNING_RED : colors.PURPS_DARK};
		}

		&:valid + label,
		&:focus + label {
			width: 70%;
			max-width: 270px;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			transform: translate(0.75rem, 0.5rem);
			color: ${({ $errored }) =>
				$errored ? colors.WARNING_RED : colors.GREY['66']};
		}

		&:focus + label {
			color: ${({ $errored }) =>
				$errored ? colors.WARNING_RED : colors.PURPS_DARK};
		}
	}

	${({ $hasValue, $isFocused, $errored }) =>
		($hasValue || $isFocused) &&
		`
		& > input + label {
			width: 70%;
			max-width: 270px;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			transform: translate(0.75rem, 0.5rem);
			color: ${$errored ? colors.WARNING_RED : colors.GREY['66']};
		}
	`}

	${({ $isFocused, $errored }) =>
		$isFocused &&
		`
		& > input + label {
			color: ${$errored ? colors.WARNING_RED : colors.PURPS_DARK};
		}
	`}

	.icon-container {
		position: absolute;
		top: 0;
		right: 0;
		transform: translate(-0.75rem, 1.125rem);
		transform: ${({ $multiLineLabel }) =>
			`translate(-0.75rem, ${
				$multiLineLabel ? '1.625rem' : '1.125rem'
			})`};
	}
`;

type TextFieldPropsType = {
	title: string;
	value?: string;
	subtitle?: string;
	children: ReactChild;
	icon?: ReactElement | null;
	error?: string | ReactElement | null;
	showErrorMessage?: boolean;
	qaMarkers?: {
		title: string;
		error: string;
	};
	hasValue?: boolean;
	isFocused?: boolean;
};

export const FloatingTextField = ({
	title,
	subtitle,
	children,
	icon,
	error,
	showErrorMessage = true,
	qaMarkers,
	value,
	hasValue,
	isFocused,
}: TextFieldPropsType) => {
	const subLabel = subtitle ? `(${subtitle})` : '';
	const label = `${title} ${subLabel}`.trim();
	const { title: titleQAMarker, error: errorQAMarker } = qaMarkers ?? {};
	const labelLength = label.length;

	const hasValueToShow =
		hasValue !== undefined ? hasValue : !!(value && value.trim());

	useTrackErrorEvent({
		error,
		showErrorMessage,
		title,
		value,
	});

	return (
		<Layout>
			<Container
				$errored={!!error}
				$hasIcon={!!icon}
				$multiLineLabel={labelLength > LABEL_BUFFER}
				$hasValue={hasValueToShow}
				$isFocused={isFocused || false}
			>
				{children}
				<label
					htmlFor={title}
					aria-label={label}
					data-qa-marker={titleQAMarker}
				>
					{label}
				</label>
				<Conditional if={icon}>
					<div className='icon-container'>{icon}</div>
				</Conditional>
			</Container>
			<Conditional if={!!error && showErrorMessage}>
				<ErrorMessage error={error} errorQAMarker={errorQAMarker} />
			</Conditional>
		</Layout>
	);
};
