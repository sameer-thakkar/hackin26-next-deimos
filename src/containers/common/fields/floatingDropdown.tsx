import type { ReactChild } from 'react';
import { useRef, useState } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';

import { isElementBelowViewportCenter } from 'Utils/scrollUtils';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { ErrorMessage } from './errorMessage';
import { LABEL_BUFFER } from './floatingTextField';
import { useTrackErrorEvent } from './useTrackErrorEvent';

const focusedDropdownLabel = css`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	transform: translate(0.75rem, 0.5rem);
	color: ${colors.PURPS_DARK};
	width: 60%;
`;

const defaultDropdownLabel = css`
	${focusedDropdownLabel};
	color: ${colors.GREY['66']};
`;

const Layout = styled.div`
	display: flex;
	flex-direction: column;
	gap: 2px;
	width: 100%;
`;

const Container = styled.div<{
	$errored: boolean;
	$isFocused: boolean;
	$hasValidValue: boolean;
	$multiLineLabel: boolean;
	$hasSmallerDropdownMenu: boolean;
}>`
	position: relative;

	.react-select__control {
		height: ${({ $multiLineLabel }) =>
			$multiLineLabel ? '4.5rem' : '3.5rem'} !important;
		border-color: ${({ $errored }) =>
			$errored ? colors.WARNING_RED : colors.GREY_DS.G6} !important;

		${({ $isFocused }) =>
			$isFocused && `border-color: ${colors.PURPS_DARK} !important;`};

		border-radius: 8px !important;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
		color: ${colors.GREY_DS.G2} !important;

		box-shadow: none !important;
	}

	.react-select__indicator-separator {
		display: none;
	}

	.react-select__value-container {
		padding-right: 0.3125rem !important;
		padding-left: 0.75rem !important;

		${({ $isFocused, $hasValidValue, $multiLineLabel }) =>
			($hasValidValue || $isFocused) &&
			css`
				padding-top: ${$multiLineLabel
					? '2.35rem'
					: '1.25rem'} !important;
				padding-bottom: 0.4375rem !important;
			`}
	}

	.react-select__indicator {
		padding-left: 0px !important;
		padding-right: 0.75rem !important;
	}

	.react-select__placeholder {
		display: none;
	}

	//in DWEB this should not apply - need to handle during integration
	.react-select__option--is-focused {
		background: transparent !important;
	}

	.react-select__option {
		background: transparent !important;
	}

	.react-select__single-value {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
		white-space: nowrap !important;
		overflow-x: auto !important;
		scrollbar-width: none;
		margin-top: 6px;

		&::-webkit-scrollbar {
			display: none;
		}
	}

	.react-select__input > input {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
		font-size: 17px !important;
		color: ${colors.GREY_DS.G2} !important;
		position: absolute;
		left: 0;
		top: 0;
		transform: ${({ $multiLineLabel }) =>
			`translate(0.75rem, ${$multiLineLabel ? '2.5rem' : '1.5rem'})`};
		caret-color: ${colors.PURPS_DARK};
		line-height: revert;
	}

	.react-select__menu {
		border-radius: 8px;
		box-shadow: 0px 0px 1px 0px rgba(0, 0, 0, 0.1),
			0px 2px 8px 0px rgba(0, 0, 0, 0.1);
		overflow: hidden;
		margin-bottom: 0.25rem;
		margin-top: 0.25rem;
	}

	.react-select__menu-list {
		${({ $hasSmallerDropdownMenu }) =>
			$hasSmallerDropdownMenu && 'max-height: 6.25rem'};
		padding: revert !important;
	}

	.react-select__option {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		color: ${colors.GREY_DS.G2} !important;
		padding: 0.75rem;
	}

	.react-select__option:active {
		background-color: ${colors.GREY_DS.G8} !important;
	}

	.unavailable-text-container {
		display: flex;
		border-radius: 8px;

		.unavailable-text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)}
			color: ${colors.GREY_DS.G2};
		}
	}
`;

const StyledLabel = styled.div<{
	$isFocused: boolean;
	$hasValidValue: boolean;
	$multiLineLabel: boolean;
}>`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	color: ${colors.GREY['66']};
	position: absolute;
	top: 0;
	left: 0;
	transform: translate(0.75rem, 1.125rem);
	pointer-events: none;
	transition: all 200ms cubic-bezier(0.455, 0.03, 0.515, 0.955);
	display: -webkit-box;
	-webkit-line-clamp: ${({ $multiLineLabel }) => ($multiLineLabel ? 2 : 1)};
	-webkit-box-orient: vertical;
	overflow: hidden;
	width: 80%;

	${({ $isFocused, $hasValidValue }) => {
		if ($hasValidValue && $isFocused) {
			return focusedDropdownLabel;
		}

		if ($hasValidValue) {
			return defaultDropdownLabel;
		}

		if ($isFocused) {
			return focusedDropdownLabel;
		}

		return '';
	}}
`;

export const FloatingDropdown = ({
	children,
	error,
	onFocusCallback,
	title,
	subtitle,
	optionSelected,
	shouldFocusAtCenter = true,
	hasSmallerDropdownMenu = false,
	isSearchable = false,
}: {
	children: (arg: {
		onFocus: () => void;
		onBlur: () => void;
		chevronStroke: string;
	}) => ReactChild;
	error?: string;
	onFocusCallback?: () => void;
	optionSelected: boolean;
	title: string;
	subtitle?: string;
	shouldFocusAtCenter?: boolean;
	hasSmallerDropdownMenu?: boolean;
	isSearchable?: boolean;
}) => {
	const subLabel = subtitle ? `(${subtitle})` : '';
	const label = `${title} ${subLabel}`.trim();
	const [isFocused, setIsFocused] = useState(false);
	const wrapperRef = useRef<HTMLDivElement | null>(null);
	const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const labelLength = label.length;

	useTrackErrorEvent({
		error,
		title,
		value: null,
	});

	const onFocus = () => {
		setIsFocused(true);
		onFocusCallback?.();
		if (timeoutRef.current) {
			clearTimeout(timeoutRef.current);
		}

		if (isSearchable) {
			timeoutRef.current = setTimeout(() => {
				if (wrapperRef.current) {
					const rect = wrapperRef.current.getBoundingClientRect();
					const currentScrollY =
						window.pageYOffset ||
						document.documentElement.scrollTop;

					const stickyOffset = 72;
					const targetScrollY =
						currentScrollY + rect.top - stickyOffset;

					window.scrollTo({
						top: Math.max(0, targetScrollY),
						behavior: 'smooth',
					});
				}
			}, 0);
			return;
		}

		if (shouldFocusAtCenter && wrapperRef.current) {
			const shouldTriggerScroll = isElementBelowViewportCenter(
				wrapperRef.current,
			);
			if (shouldTriggerScroll) {
				timeoutRef.current = setTimeout(() => {
					wrapperRef.current?.scrollIntoView({
						behavior: 'smooth',
						block: 'center',
					});
				}, 0);
			}
		}
	};

	const onBlur = () => {
		setIsFocused(false);
	};

	return (
		<Layout ref={wrapperRef}>
			<Container
				$isFocused={isFocused}
				$hasValidValue={optionSelected}
				$errored={!!error}
				$multiLineLabel={labelLength > LABEL_BUFFER}
				$hasSmallerDropdownMenu={hasSmallerDropdownMenu}
			>
				{children({
					onFocus,
					onBlur,
					chevronStroke: isFocused ? colors.PURPS : colors.GREY_DS.G2,
				})}
				<StyledLabel
					$isFocused={isFocused}
					$hasValidValue={optionSelected}
					$multiLineLabel={labelLength > LABEL_BUFFER}
				>
					{label}
				</StyledLabel>
			</Container>
			<Conditional if={!!error && !isFocused}>
				<ErrorMessage error={error} />
			</Conditional>
		</Layout>
	);
};
