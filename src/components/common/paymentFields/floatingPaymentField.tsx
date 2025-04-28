import type { ReactElement } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import Icon from '@headout/aer/src/atoms/Icon';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { ErrorMessage } from 'Containers/common/fields/errorMessage';

import { ErrorIcon } from 'Assets/svg/checkout/error';

import { getBrandIcon } from 'Utils/cardUtils';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import Conditional from '../conditional';
import RenderOneOf from '../renderOneOf';

export const Layout = styled.div`
	display: flex;
	flex-direction: column;
	gap: 2px;
	width: 100%;
`;

const FloatingField = styled.div<{
	$isEmpty: boolean;
	$isActive: boolean;
	$hasErrored: boolean;
}>`
	position: relative;
	width: 100%;
	height: 3.5rem;
	overflow: hidden;
	border: 1px solid;
	border-radius: 8px;
	border-color: ${colors.GREY.E2};
	background-color: ${colors.WHITE};
	${({ $isActive }) => $isActive && `border-color: ${colors.PURPS_DARK}`};
	${({ $hasErrored }) =>
		$hasErrored && `border-color: ${colors.WARNING_RED}`};

	& > div:first-child {
		height: inherit;
	}

	& > .payment-field-label {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		color: ${colors.GREY['66']};
		position: absolute;
		top: 0;
		left: 0;
		pointer-events: none;
		transform: translate(9px, 16px);
		transition: all 200ms cubic-bezier(0.455, 0.03, 0.515, 0.955);
		white-space: nowrap;

		${({ $isActive, $isEmpty }) =>
			($isActive || !$isEmpty) &&
			css`
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
				transform: translate(9px, 8px);
			`};

		${({ $isActive }) => $isActive && `color: ${colors.PURPS_DARK}`};
		${({ $hasErrored, $isActive, $isEmpty }) =>
			$hasErrored &&
			($isActive || !$isEmpty) &&
			`color: ${colors.WARNING_RED}`};
	}

	& > .payment-field-icon {
		position: absolute;
		top: 0;
		right: 0;
		transform: translate(-0.75rem, 1.125rem);
	}
`;

type FloatingPaymentFieldPropsType = {
	isEmpty: boolean;
	isActive: boolean;
	error: string | null;
	label: string;
	showBrandIcon?: boolean;
	brand?: string;
	children: ReactElement;
	className?: string;
};

export const FloatingPaymentField = ({
	isEmpty,
	isActive,
	error,
	label,
	showBrandIcon = false,
	brand = '',
	className,
	children,
}: FloatingPaymentFieldPropsType) => (
	<Layout className={className}>
		<FloatingField
			$isEmpty={isEmpty}
			$isActive={isActive}
			$hasErrored={!!error}
		>
			{children}
			<label className='payment-field-label'>{label}</label>
			<div className='payment-field-icon'>
				<RenderOneOf
					positionalConditions={[!!error, showBrandIcon]}
					noDefault
				>
					<ErrorIcon />
					<Icon height={2} src={getBrandIcon(brand, true)} />
				</RenderOneOf>
			</div>
		</FloatingField>
		<Conditional if={!!error}>
			<ErrorMessage error={error} />
		</Conditional>
	</Layout>
);
