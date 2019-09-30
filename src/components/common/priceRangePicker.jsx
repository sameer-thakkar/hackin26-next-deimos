import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import Gen from 'Utils/gen';

class PriceRangePicker extends React.PureComponent {
	onPriceRangeClick = range => {
		this.props.onPriceRangeClick(range);
	};

	getPriceRanges = () => {
		const rangeOf = (min, max) => ({ min, max });
		return new List([
			rangeOf(),
			rangeOf(0, 50),
			rangeOf(50, 100),
			rangeOf(100, 500),
			rangeOf(500, 1000),
			rangeOf(1000),
		])
			.filter(range => !range.min || range.min <= this.props.max)
			.filter(range => !range.max || range.max > this.props.min)
			.map(range =>
				range.min
					? {
							min: Math.max(range.min, this.props.min),
							max: range.max,
					  }
					: range,
			);
	};

	getPriceRangeComps = () => {
		const priceRanges = this.getPriceRanges();
		if (priceRanges.size > 2) {
			// All range will always be there
			return priceRanges.map(this.mapPriceRangeToComp);
		}
		// else
		return null;
	};

	mapPriceRangeToString = range => {
		const { currency } = this.props;
		const { min, max } = range;
		if (!min && !max) return 'All';
		if (!max) return `>${Gen.formatPrice(min, currency)}`;
		return `${Gen.formatPrice(min, currency)} - ${Gen.formatPrice(
			max,
			currency,
		)}`;
	};
	mapPriceRangeToComp = range => {
		const { start, end } = this.props;
		const isSelected =
			((!range.min && !start) || start === range.min) &&
			((!range.max && !end) || end === range.max);
		return (
			<div
				className='price-range'
				key={`min-${range.min}`}
				onClick={() => this.onPriceRangeClick(range)}
			>
				<div
					className={`square-indicator ${
						isSelected ? 'selected' : ''
					}`}
				/>
				<div className='price-range-text'>
					<span>{this.mapPriceRangeToString(range)}</span>
				</div>
			</div>
		);
	};

	render() {
		return (
			<div className='price-range-picker'>
				{this.getPriceRangeComps()}
			</div>
		);
	}
}

PriceRangePicker.propTypes = {
	min: PropTypes.number.isRequired,
	max: PropTypes.number.isRequired,
	start: PropTypes.number.isRequired,
	end: PropTypes.number.isRequired,
	currency: PropTypes.object.isRequired,
	onPriceRangeClick: PropTypes.func.isRequired,
};

export default PriceRangePicker;
