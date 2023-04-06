import React from 'react';

import { formatPrice } from 'Utils/gen';

type Props = {
	min?: number;
	max?: number;
	start?: number;
	end?: number;
	currency?: any;
	onPriceRangeClick?: (...args: any[]) => any;
};

class PriceRangePicker extends React.PureComponent<Props> {
	onPriceRangeClick = (range: any) => {
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		this.props.onPriceRangeClick(range);
	};

	getPriceRanges = () => {
		const rangeOf = (min: any, max: any) => ({ min, max });
		return (
			[
				// @ts-expect-error TS(2554): Expected 2 arguments, but got 0.
				rangeOf(),
				rangeOf(0, 50),
				rangeOf(50, 100),
				rangeOf(100, 500),
				rangeOf(500, 1000),
				// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
				rangeOf(1000),
			]
				// @ts-expect-error TS(2532): Object is possibly 'undefined'.
				.filter(range => !range.min || range.min <= this.props.max)
				// @ts-expect-error TS(2532): Object is possibly 'undefined'.
				.filter(range => !range.max || range.max > this.props.min)
				.map(range =>
					range.min
						? {
								// @ts-expect-error TS(2345): Argument of type 'number | undefined' is not assig... Remove this comment to see the full error message
								min: Math.max(range.min, this.props.min),
								max: range.max,
						  }
						: range,
				)
		);
	};

	getPriceRangeComps = () => {
		const priceRanges = this.getPriceRanges();
		if (priceRanges.length > 2) {
			// All range will always be there
			return priceRanges.map(this.mapPriceRangeToComp);
		}
		// else
		return null;
	};

	mapPriceRangeToString = (range: any) => {
		const { currency } = this.props;
		const { min, max } = range;
		if (!min && !max) return 'All';
		if (!max) return `>${formatPrice(min, currency)}`;
		return `${formatPrice(min, currency)} - ${formatPrice(max, currency)}`;
	};
	mapPriceRangeToComp = (range: any) => {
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

export default PriceRangePicker;
