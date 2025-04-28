import React, { useState } from 'react';

// eslint-disable-next-line no-restricted-imports
import Input from '@headout/aer/src/atoms/Input';
import FormElement from '@headout/aer/src/molecules/FormElement';
import { css } from '@headout/pixie/css';

import { FloatingPaymentField } from 'Components/common/paymentFields/floatingPaymentField';
import { useIsCardBrandInSupportedNetworks } from 'Components/common/paymentFields/saveCardCheckbox/hook/useIsSaveCardSupported';

import {
	getRequiredCvvLength,
	validateRequiredCvvForSavedCard,
} from 'Utils/validationUtils';

import creditCVV from 'Static/svg/desktop/credit-cvv.svg';

import { CvvTooltip } from './cvvTooltip';

// Desktop styles
const desktopStyles = {
	cvvContainer: css({
		paddingLeft: '2.25rem',
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.8',
	}),
	cvvText: css({
		textStyle: 'Semantics/UI Label/Large (Heavy)',
	}),
	cvvIcon: css({
		color: 'semantic.text.grey.2',
	}),
	cvvInputWrapper: css({
		position: 'relative',
		width: '13.84375rem',
	}),
	input: css({
		width: '13.84375rem',
	}),
};

type CvvInputBoxProps = {
	onCvvChange: (cvv: string) => void;
	cvvValue: string;
	showTitle?: boolean;
	error?: string | null;
	isMobile?: boolean;
	cardScheme: string;
};

export const CvvInputBox = ({
	onCvvChange,
	cvvValue,
	showTitle = true,
	error,
	isMobile,
	cardScheme,
}: CvvInputBoxProps) => {
	const [localError, setLocalError] = useState<string | null>(null);
	const [isActive, setIsActive] = useState(false);
	const isAmexSupported =
		useIsCardBrandInSupportedNetworks('AMERICAN_EXPRESS');

	const handleBlur = () => {
		setIsActive(false);
		const { error: validationError } = validateRequiredCvvForSavedCard(
			cvvValue,
			cardScheme,
		);
		setLocalError(validationError);
	};

	const handleFocus = () => {
		setIsActive(true);
	};

	const handleChange = (value: string) => {
		onCvvChange(value);
		if (localError) {
			setLocalError(null);
		}
	};

	const displayError = error ?? localError;

	const requiredLength = getRequiredCvvLength(cardScheme);

	if (isMobile) {
		return (
			<RenderMobileInput
				cvvValue={cvvValue}
				isActive={isActive}
				displayError={displayError}
				handleChange={handleChange}
				handleBlur={handleBlur}
				handleFocus={handleFocus}
				cvvLength={requiredLength}
			/>
		);
	}

	return (
		<div
			className={desktopStyles.cvvContainer}
			style={{
				paddingBottom: displayError ? '1.25rem' : 0,
			}}
		>
			<FormElement
				size='full'
				title={
					showTitle ? (
						<CvvTooltip isAmexSupported={isAmexSupported} />
					) : null
				}
				error={displayError}
				forElement='cvv-input'
				className={desktopStyles.cvvInputWrapper}
			>
				<Input
					id='cvv-input'
					value={cvvValue}
					defaultValue={cvvValue}
					handleChange={handleChange}
					handleBlur={handleBlur}
					placeholder='CVV'
					className={desktopStyles.input}
					tailwind={displayError ? 'border-rhapsody' : ''}
					ariaDescribedBy='cvv-input-error'
					icon={creditCVV}
					handleReturnFun={handleBlur}
					maxLength={requiredLength}
				/>
			</FormElement>
		</div>
	);
};

// Mobile input styles
const mobileInputStyles = css({
	border: 'none',
	height: '100%',
	width: '100%',
	fontSize: 'font.size.17',
	fontWeight: '400',
	lineHeight: 'lh.20',
	letterSpacing: 'ls.0',
	outline: 'none',
	padding: '28px 12px 8px',
});

const mobileInputWrapperStyles = css({
	'@media (max-width: 768px)': {
		width: 'auto !important',
		marginLeft: '2rem',
	},
});

const RenderMobileInput = ({
	cvvValue,
	displayError,
	handleBlur,
	handleChange,
	handleFocus,
	isActive,
	cvvLength,
}: {
	cvvValue: string;
	isActive: boolean;
	displayError: string | null;
	handleChange: (value: string) => void;
	handleBlur: () => void;
	handleFocus: () => void;
	cvvLength: number;
}) => {
	return (
		<FloatingPaymentField
			isEmpty={!cvvValue}
			isActive={isActive}
			error={displayError}
			label='CVV'
			showBrandIcon
			brand='hobrandcvv'
			className={mobileInputWrapperStyles}
		>
			<input
				id='cvv-input-mobile'
				value={cvvValue}
				autoFocus
				onChange={e => handleChange(e.target.value)}
				onBlur={handleBlur}
				onFocus={handleFocus}
				placeholder=''
				aria-describedby='cvv-input-error'
				onKeyDown={e => e.key === 'Enter' && handleBlur()}
				className={mobileInputStyles}
				maxLength={cvvLength}
				type='number'
			/>
		</FloatingPaymentField>
	);
};
