import React, { memo, useCallback, useEffect, useRef, useState } from 'react';

import {
	CurrentNumber,
	minusButton,
	numberContainer,
	NumberWrapper,
	plusButton,
	PreviousNumber,
	stepperWrapper,
} from 'Components/common/crossSell/inputStepper/styles';

import { MinusSVG } from './assets/MinusSVG';
import { PlusSVG } from './assets/PlusSVG';

interface IInputStepper {
	minValue: number;
	maxValue: number;
	step?: number;
	initial?: number;
	onValueChange?: (value: number) => void;
	onBelowLimit?: () => void;
	onAboveLimit?: () => void;
	resetTimeout?: number;
}

export const InputStepper: React.FC<IInputStepper> = memo(props => {
	const {
		minValue,
		maxValue,
		step = 1,
		initial = 1,
		onValueChange,
		onBelowLimit,
		onAboveLimit,
		resetTimeout = 300,
	} = props;

	//states
	const [value, setValue] = useState(initial);
	const [previousValue, setPreviousValue] = useState<number | null>(null);
	const [isIncrementing, setIsIncrementing] = useState(true);

	//refs
	const isUserInteracting = useRef(false);
	const timeoutId = useRef<NodeJS.Timeout | null>(null);

	//effects
	useEffect(() => {
		if (!isUserInteracting.current) {
			setValue(initial);
		}
	}, [initial]);

	//callbacks
	const updateValue = useCallback(
		(newValue: number) => {
			setPreviousValue(value);
			setValue(newValue);
			onValueChange?.(newValue);
		},
		[onValueChange, value],
	);

	const resetValue = useCallback(() => {
		timeoutId.current && clearTimeout(timeoutId.current);
		timeoutId.current = setTimeout(() => {
			setValue(maxValue);
		}, resetTimeout);
	}, [maxValue, resetTimeout]);

	const handleIncrement = useCallback(
		(e: React.MouseEvent) => {
			e.stopPropagation();
			if (value < maxValue) {
				isUserInteracting.current = true;
				setIsIncrementing(true);
				updateValue(value + step);
			} else {
				onAboveLimit?.();
			}
		},
		[maxValue, onAboveLimit, step, updateValue, value],
	);

	const handleDecrement = useCallback(
		(e: React.MouseEvent) => {
			e.stopPropagation();
			if (value > minValue) {
				isUserInteracting.current = true;
				setIsIncrementing(false);
				updateValue(value - step);
			} else {
				onBelowLimit?.();
				resetValue();
			}
		},
		[minValue, onBelowLimit, resetValue, step, updateValue, value],
	);

	return (
		<div className={stepperWrapper}>
			<button
				onClick={handleDecrement}
				disabled={value < minValue}
				className={minusButton}
			>
				<MinusSVG disabled={value < minValue} />
			</button>
			<div className={numberContainer}>
				<NumberWrapper>
					{previousValue !== null && (
						<PreviousNumber
							key={`prev-${previousValue}`}
							isIncrementing={isIncrementing}
						>
							{previousValue}
						</PreviousNumber>
					)}
					<CurrentNumber key={value} isIncrementing={isIncrementing}>
						<span>{value}</span>
					</CurrentNumber>
				</NumberWrapper>
			</div>
			<button
				onClick={handleIncrement}
				disabled={value >= maxValue}
				className={plusButton}
			>
				<PlusSVG disabled={value >= maxValue} />
			</button>
		</div>
	);
});

InputStepper.displayName = 'InputStepper';
