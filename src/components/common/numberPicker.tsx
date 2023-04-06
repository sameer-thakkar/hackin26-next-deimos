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
// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onChange(newValue, true);
	};

	onDecrement = () => {
		const { step, value, minValue, onChange } = this.props;
		if (value <= minValue) {
			return;
		}
		const newValue = Math.max(value - step, minValue);
// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onChange(newValue, true);
	};

	render() {
		const { minValue, maxValue, value } = this.props;
		return (
			<div className='core-number-picker'>
				<div className={`action-handle`} onClick={this.onDecrement}>
					<MinusIcon disabled={value <= minValue} />
				</div>
				<p className='value'>{value}</p>
				<div className={`action-handle`} onClick={this.onIncrement}>
					<PlusIcon disabled={value >= maxValue} />
				</div>
			</div>
		);
	}
}

export default NumberPicker;
