import React from 'react';
import PropTypes from 'prop-types';
import InputRange from 'react-input-range';

class PriceFilter extends React.Component {
	constructor(props, ...args) {
		super(props, ...args);
		this.state = {
			start: props.start || props.min,
			end: props.end || props.max,
		};
	}

	componentWillReceiveProps(nextProps) {
		const minChanged = nextProps.min !== this.props.min;
		const maxChanged = nextProps.max !== this.props.max;
		const startChanged = nextProps.start !== this.props.start;
		const endChanged = nextProps.end !== this.props.end;
		if (minChanged || maxChanged || startChanged || endChanged) {
			this.setState({
				start: this.getStartFromProps(nextProps),
				end: this.getEndFromProps(nextProps),
			});
		}
	}

	onSliderChange = value => {
		this.setState({
			start: value.min,
			end: value.max,
		});
	};

	onSliderChangeComplete = range => {
		this.props.onChange(range);
	};

	onMinPriceEdited = minPrice => {
		const max = this.getEndFromProps();
		const min = minPrice < max ? minPrice : this.getStartFromProps();
		this.props.onChange({ min, max });
	};

	onMaxPriceEdited = maxPrice => {
		const min = this.getStartFromProps();
		const max = maxPrice > min ? maxPrice : this.getEndFromProps();
		this.props.onChange({ min, max });
	};

	getStartFromProps = (props = this.props) => {
		const { min, max, start } = props;
		if (!start) return min;
		if (start >= min && start <= max) return start;
		return min;
	};

	getEndFromProps = (props = this.props) => {
		const { min, max, end } = props;
		if (!end) return max;
		if (end >= min && end <= max) return end;
		return max;
	};

	render() {
		const value = { min: this.state.start, max: this.state.end };
		const { currency, min, max } = this.props;
		const currencySymbol = currency.get('localSymbol');
		return (
			<div className='price-filter'>
				<InputRange
					minValue={min}
					maxValue={max}
					value={value}
					onChange={this.onSliderChange}
					onChangeComplete={this.onSliderChangeComplete}
				/>
				<div className='price-filter-input'>
					<span>
						{currencySymbol}
						{value.min}
					</span>
					<span>
						{currencySymbol}
						{value.max}
					</span>
				</div>
			</div>
		);
	}
}

PriceFilter.propTypes = {
	min: PropTypes.number.isRequired,
	max: PropTypes.number.isRequired,
	currency: PropTypes.object.isRequired,
	start: PropTypes.number,
	end: PropTypes.number,
	onChange: PropTypes.func.isRequired,
};

export default PriceFilter;
