import type { ReactElement } from 'react';
import { useState } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';

import { getUserFieldQAMarkers } from 'Utils/bookingFlowUtils';

import { QA_MARKERS } from 'Constants/qaMarkers';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { ErrorMessage } from './errorMessage';
import {
	Container as FloatingTextFieldContainer,
	FloatingTextField,
	Layout,
} from './floatingTextField';
import { useTrackErrorEvent } from './useTrackErrorEvent';

const PhoneField = styled.div`
	display: flex;
	position: relative;

	${FloatingTextFieldContainer} {
		& > input {
			border-radius: 0px 7px 7px 0px;
			border-left: initial;
		}

		&::before {
			content: '';
			position: absolute;
			top: 0.0625rem;
			left: 0;
			height: 3.375rem;
			width: 1px;
			background-color: ${colors.GREY_DS.G6};
		}
	}
`;

const CountrySelectContainer = styled.div<{
	$isFocused: boolean;
	$errored: boolean;
}>`
	& > div:first-child {
		background-color: ${colors.GREY.FA};
		border-radius: revert;
		border: revert;
		border-radius: 7px 0px 0px 7px;
		border: 1px solid ${colors.GREY_DS.G6};
		border-right-style: none;
		padding: 1.0625rem 0.75rem;
		height: 3.5rem;

		${({ $isFocused }) =>
			$isFocused && `border-color: ${colors.PURPS_DARK}`};

		${({ $errored }) => $errored && `border-color: ${colors.WARNING_RED}`};
	}

	.country-select {
		span {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
			color: ${colors.GREY_DS.G2};
			margin-top: -2px;
		}
	}

	.dropdown-icon {
		margin-left: 1.375rem !important;
	}
`;

export const FloatingPhoneField = ({
	inputEl,
	countrySelect,
	title,
	error,
	icon,
	value,
}: {
	title: string;
	inputEl: (arg?: any) => ReactElement;
	countrySelect: (arg?: any) => ReactElement;
	icon?: ReactElement;
	error?: string;
	value?: string;
}) => {
	const [isFocused, setIsFocused] = useState(false);
	const onFocus = () => {
		setIsFocused(true);
	};
	const onBlur = () => {
		setIsFocused(false);
	};

	const { error: errorQAMarker } =
		getUserFieldQAMarkers(
			QA_MARKERS.CHECKOUT_PAGE.USER_FIELDS.PHONE_NUMBER,
		) ?? {};

	useTrackErrorEvent({
		error,
		title,
		value,
	});

	return (
		<Layout>
			<PhoneField>
				<CountrySelectContainer
					$isFocused={isFocused}
					$errored={!!error}
				>
					{countrySelect()}
				</CountrySelectContainer>
				<FloatingTextField
					title={title}
					error={error}
					icon={icon}
					showErrorMessage={false}
					qaMarkers={{
						title: 'phone-label',
						error: 'phone-error',
					}}
				>
					{inputEl({
						onFocus,
						onBlur,
						'data-qa-marker': 'phone-input',
					})}
				</FloatingTextField>
			</PhoneField>
			<Conditional if={!!error}>
				<ErrorMessage error={error} errorQAMarker={errorQAMarker} />
			</Conditional>
		</Layout>
	);
};
