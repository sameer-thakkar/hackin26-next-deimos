import React, { useState } from 'react';

import { strings } from '@headout/aqua';
// eslint-disable-next-line import/namespace
import { Button } from '@headout/eevee';

import Conditional from 'Components/common/conditional';

import GreenCircleCheckMark from 'Assets/svg/greenCircleCheckMark';

import { inputFieldStyles } from './styles';

interface InputFieldProps {
	label?: string;
	placeholder?: string;
	value?: string;
	onChange?: (value: string) => void;
	validate?: (value: string) => string | null;
	successMessage?: string;
	errorMessage?: string;
	fetchFunction: (inputValue: string) => Promise<void>;
}

const EmailInputField = ({
	label,
	placeholder = strings.TYPE_SOMETHING,
	value = '',
	onChange,
	validate,
	successMessage = '',
	fetchFunction,
}: InputFieldProps) => {
	const styles = inputFieldStyles();
	const [inputValue, setInputValue] = useState(value);
	const [error, setError] = useState<string | null>(null);
	const [apiError, setApiError] = useState<string | null>(null);
	const [success, setSuccess] = useState<boolean>(false);
	const [loading, setLoading] = useState<boolean>(false);

	const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const newValue = event.target.value;
		setInputValue(newValue);
		if (error) setError(null);
		if (onChange) {
			onChange(newValue);
		}
	};

	const handleSubmit = async () => {
		if (validate) {
			const validationError = validate(inputValue);
			setError(validationError);
			setSuccess(false);
			setApiError(null);
			if (validationError) return;
		}

		setLoading(true);
		setApiError(null);
		try {
			await fetchFunction(inputValue);
			setSuccess(true);
			setInputValue('');
			setTimeout(() => {
				setSuccess(false);
			}, 4000);
		} catch (error) {
			const apiError = new Error(error as string);
			setSuccess(false);
			setApiError(apiError.message);
		} finally {
			setLoading(false);
		}
	};

	const buttonState = loading ? 'loading' : 'default';
	return (
		<div className={styles.container}>
			<Conditional if={label}>
				<label className={styles.label} htmlFor='inputField'>
					{label}
				</label>
			</Conditional>
			<input
				type='text'
				id='inputField'
				className={styles.input + ' ' + (error ? 'error-outline' : '')}
				value={inputValue}
				placeholder={placeholder}
				onChange={handleChange}
			/>
			<Conditional if={inputValue}>
				<Button
					as={'button'}
					variant='tertiary'
					className={styles.button}
					primaryText={'Submit'}
					state={buttonState}
					onClick={handleSubmit}
				/>
			</Conditional>
			{error && <div className={styles.error}>{error}</div>}
			{apiError && <div className={styles.error}>{apiError}</div>}
			{success && !loading && (
				<div className={styles.success}>
					{' '}
					<GreenCircleCheckMark />
					{successMessage}
				</div>
			)}
		</div>
	);
};

export default EmailInputField;
