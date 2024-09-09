import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { MinusIcon, PlusIcon } from 'Assets/svg/mobile/bookingPage';

import { TRIGGERED_BY } from 'Constants/analytics';

type OwnProps = {
	onChange?: (...args: any[]) => any;
	step?: number;
	minValue?: number;
	maxValue?: number;
	value?: number;
	greaterThanMaxSelectionAttempted?: (value: number) => void;
};

type Props = OwnProps & typeof NumberPicker.defaultProps;

const CoreNumberPicker = styled.div`
	display: inline-flex;
	align-items: center;

	.action-handle {
		align-items: center;
		box-sizing: border-box;
		justify-content: center;
		border: none;
		cursor: pointer;
		display: flex;
	}
	.disabled {
		background: #f0f0f0;
		color: #888;
		cursor: auto;
	}
	.value {
		color: #545454;
		font-family: halyard-text, sans-serif;
		font-size: 15px;
		font-style: normal;
		font-weight: 400;
		line-height: 20px;
		margin: 0;
		text-align: center;
		width: 1.875rem;
	}

	@media (max-width: 767px) {
		.value {
			width: 1.75rem;
		}
	}
`;

class NumberPicker extends React.Component<Props> {
	static defaultProps = {
		step: 1,
		minValue: 0,
		maxValue: 100,
		value: 0,
	};

	componentDidMount() {
		const { value, minValue, maxValue, onChange } = this.props;
		if (value >= minValue && value <= maxValue) {
			onChange?.(value, false, { triggeredBy: TRIGGERED_BY.AUTOMATIC });
		}
	}

	onIncrement = () => {
		const {
			step,
			value,
			maxValue,
			onChange,
			greaterThanMaxSelectionAttempted,
		} = this.props;
		if (value >= maxValue) {
			greaterThanMaxSelectionAttempted?.(value);
			return;
		}
		const newValue = Math.min(value + step, maxValue);
		if (onChange) {
			onChange(newValue, true, { triggeredBy: TRIGGERED_BY.USER });
		}
	};

	onDecrement = () => {
		const { step, value, minValue, onChange } = this.props;
		if (value <= minValue) {
			return;
		}
		const newValue = Math.max(value - step, minValue);
		if (onChange) {
			onChange(newValue, true, { triggeredBy: TRIGGERED_BY.USER });
		}
	};

	render() {
		const { minValue, maxValue, value } = this.props;
		return (
			<CoreNumberPicker className='core-number-picker'>
				<button
					className={`action-handle`}
					data-qa-marker='decrement-button'
					onClick={this.onDecrement}
					disabled={value <= minValue}
					aria-disabled={value <= minValue}
					aria-label='Decrease value'
				>
					<MinusIcon disabled={value <= minValue} />
				</button>
				<p className='value'>{value}</p>
				<button
					data-qa-marker='increment-button'
					className={`action-handle`}
					onClick={this.onIncrement}
					aria-label='Increase value'
					aria-disabled={value >= maxValue}
				>
					<PlusIcon disabled={value >= maxValue} />
				</button>
			</CoreNumberPicker>
		);
	}
}

export default NumberPicker;
