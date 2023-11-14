import React from 'react';

import { MinusIcon, PlusIcon } from 'Assets/svg/mobile/bookingPage';

type OwnProps = {
	onChange?: (...args: any[]) => any;
	step?: number;
	minValue?: number;
	maxValue?: number;
	value?: number;
};

type Props = OwnProps & typeof NumberPicker.defaultProps;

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
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onChange(value, false);
		}
	}

	onIncrement = () => {
		const { step, value, maxValue, onChange } = this.props;
		if (value >= maxValue) {
			return;
		}
		const newValue = Math.min(value + step, maxValue);
		if (onChange) {
			onChange(newValue, true);
		}
	};

	onDecrement = () => {
		const { step, value, minValue, onChange } = this.props;
		if (value <= minValue) {
			return;
		}
		const newValue = Math.max(value - step, minValue);
		if (onChange) {
			onChange(newValue, true);
		}
	};

	render() {
		const { minValue, maxValue, value } = this.props;
		return (
			<div className='core-number-picker'>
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
			</div>
		);
	}
}

export default NumberPicker;
