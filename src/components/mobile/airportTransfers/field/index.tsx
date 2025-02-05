import type { ReactNode } from 'react';
import { forwardRef } from 'react';

import Conditional from 'Components/common/conditional';

import { CloseMin } from 'Assets/svg/selectScreen';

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
		onFocus?: () => void;
		showClearButton?: boolean;
		onClear?: () => void;
		qaMarker?: string;
	}
>(
	(
		{
			icon,
			placeholder,
			onClick,
			onInputValueChange,
			value,
			readOnly,
			onFocus,
			onClear,
			qaMarker,
			showClearButton = false,
		},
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
					data-qa-marker={
						qaMarker ? qaMarker : `input-${placeholder}`
					}
					onFocus={onFocus}
					$showClearButton={showClearButton}
				/>

				<Conditional if={showClearButton && value}>
					<span className='clear-button' onClick={onClear}>
						<CloseMin className='clear' width={16} height={16} />
					</span>
				</Conditional>

				<Conditional if={placeholder && readOnly}>
					<label className='label'>{placeholder}</label>
				</Conditional>
			</FieldWrapper>
		);
	},
);

Field.displayName = 'Field';
