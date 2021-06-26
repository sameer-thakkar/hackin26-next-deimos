import React from 'react';
import PropTypes from 'prop-types';
import { MinusIcon, PlusIcon } from 'Assets/svg/mobile/bookingPage';

class NumberPicker extends React.Component {
	componentDidMount() {
		const { value, minValue, maxValue, onChange } = this.props;
		if (value >= minValue && value <= maxValue) {
			onChange(value, false);
		}
	}

	onIncrement = () => {
		const { step, value, maxValue, onChange } = this.props;
		if (value >= maxValue) {
			return;
		}
		const newValue = Math.min(value + step, maxValue);
		onChange(newValue, true);
	};

	onDecrement = () => {
		const { step, value, minValue, onChange } = this.props;
		if (value <= minValue) {
			return;
		}
		const newValue = Math.max(value - step, minValue);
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

NumberPicker.defaultProps = {
	step: 1,
	minValue: 0,
	maxValue: 100,
	value: 0,
};

NumberPicker.propTypes = {
	onChange: PropTypes.func.isRequired,
	step: PropTypes.number.isRequired,
	minValue: PropTypes.number.isRequired,
	maxValue: PropTypes.number.isRequired,
	value: PropTypes.number.isRequired,
};

export default NumberPicker;
