import { forwardRef, ReactNode } from 'react';

import Conditional from 'Components/common/conditional';

import { FieldWrapper, IconWrapper, InputDisplay } from '../styles';

export const Field = forwardRef<
	HTMLInputElement,
	{
		icon: ReactNode;
		placeholder?: string;
		onClick?: () => void;
		onInputValueChange?: (value: string) => void;
		value?: string;
		readOnly?: boolean;
	}
>(
	(
		{ icon, placeholder, onClick, onInputValueChange, value, readOnly },
		ref,
	) => {
		return (
			<FieldWrapper
				onClick={onClick}
				$hasValue={!!value}
				className='field'
			>
				<IconWrapper>{icon}</IconWrapper>

				<InputDisplay
					ref={ref}
					value={value ?? ''}
					onChange={e => onInputValueChange?.(e.target.value)}
					placeholder={placeholder}
					readOnly={readOnly}
					$useNativePlaceholder={!!placeholder && !readOnly}
					type='text'
					autoComplete='off'
					data-qa-marker={`input-${placeholder}`}
				/>

				<Conditional if={placeholder && readOnly}>
					<label className='label'>{placeholder}</label>
				</Conditional>
			</FieldWrapper>
		);
	},
);

Field.displayName = 'Field';
