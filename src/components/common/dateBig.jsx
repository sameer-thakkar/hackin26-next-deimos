import React from 'react';
import PropTypes from 'prop-types';

import LSpan from '../core/common/localizedTags/localizedSpan';

class DateBig extends React.PureComponent {
	static propTypes = {
		dateAsString: PropTypes.string,
		cutPriceAsString: PropTypes.string,
		priceAsString: PropTypes.string,
		isAvailable: PropTypes.bool.isRequired,
		isEmpty: PropTypes.bool.isRequired,
		isMinPrice: PropTypes.bool,
		localSymbol: PropTypes.string,
		onClick: PropTypes.func,
		isSeatMap: PropTypes.bool,
		fullDate: PropTypes.string,
		selectedDate: PropTypes.string,
	};

	onClick = () => {
		const { onClick } = this.props;
		if (onClick) onClick();
	};

	getPriceDiv = () => {
		const {
			priceAsString,
			cutPriceAsString,
			isAvailable,
			localSymbol,
			isMinPrice,
		} = this.props;
		const hasLocalSymbol = !!(localSymbol && localSymbol.length === 1);
		const cutPriceDiv = cutPriceAsString ? (
			<div className='cut-price'>
				<span>{`${
					hasLocalSymbol ? localSymbol : ''
				}${cutPriceAsString}`}</span>
			</div>
		) : (
			''
		);
		return isAvailable ? (
			<div className='price-wrapper'>
				<div className={`price ${isMinPrice ? 'min-price' : ''}`}>
					<span>{`${
						hasLocalSymbol ? localSymbol : ''
					}${priceAsString}`}</span>
				</div>
				{cutPriceDiv}
			</div>
		) : (
			<div className='price-wrapper'>
				<span>Unavailable</span>
			</div>
		);
	};

	render() {
		const {
			dateAsString,
			isEmpty,
			isAvailable,
			isSeatMap,
			selectedDate,
			fullDate,
		} = this.props;
		const selected = fullDate === selectedDate;
		return isEmpty ? (
			<div
				className={`${
					isSeatMap
						? 'date-big-wrapper-dual-month'
						: 'date-big-wrapper'
				} empty`}
			/>
		) : (
			<div
				className={`${
					isSeatMap
						? 'date-big-wrapper-dual-month'
						: 'date-big-wrapper'
				} ${isAvailable ? '' : 'unavailable'} ${
					isSeatMap && selected ? 'selected-date' : ''
				} `}
				onClick={this.onClick}
			>
				<div className='date-label'>
					<LSpan>{dateAsString}</LSpan>
				</div>
				{this.getPriceDiv()}
			</div>
		);
	}
}

export default DateBig;
