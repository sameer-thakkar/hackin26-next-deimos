import React from 'react';
import PropTypes from 'prop-types';

import LSpan from './localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { formatPrice } from 'Utils/gen';

const DateBig = ({
	dateAsString,
	isEmpty,
	isAvailable,
	isSeatMap,
	selectedDate,
	fullDate,
	price,
	cutPrice,
	currency,
	isMinPrice,
	unavailableText,
	onClick,
	isSoldOut = false,
	isComparisonTable,
}) => {
	const cutPriceDiv = cutPrice ? (
		<div className='cut-price'>
			<span>{formatPrice(cutPrice, currency)}</span>
		</div>
	) : (
		''
	);
	const selected = fullDate === selectedDate;
	let dateElementContent = (
		<>
			<div className='date-label'>
				<LSpan>{dateAsString}</LSpan>
			</div>
			{isAvailable ? (
				<div className='price-wrapper'>
					<div className={`price ${isMinPrice ? 'min-price' : ''}`}>
						<span>{formatPrice(price, currency)}</span>
					</div>
					{cutPriceDiv}
				</div>
			) : (
				<div className='price-wrapper'>{unavailableText}</div>
			)}{' '}
		</>
	);

	if (isSoldOut) {
		dateElementContent = (
			<div className='date-label sold-out'>
				{strings.CMN_SOLD_OUT.toLowerCase()}
			</div>
		);
	}

	return isEmpty ? (
		<div
			className={`${
				isSeatMap ? 'date-big-wrapper-dual-month' : 'date-big-wrapper'
			} empty`}
		/>
	) : (
		<div
			className={`${
				isSeatMap ? 'date-big-wrapper-dual-month' : 'date-big-wrapper'
			} ${isAvailable ? '' : 'unavailable'} ${
				isSeatMap && selected && !isComparisonTable
					? 'selected-date'
					: ''
			} `}
			onClick={() => {
				if (onClick) onClick();
			}}
		>
			{dateElementContent}
		</div>
	);
};

DateBig.propTypes = {
	dateAsString: PropTypes.string,
	cutPrice: PropTypes.number,
	price: PropTypes.number,
	isAvailable: PropTypes.bool.isRequired,
	isEmpty: PropTypes.bool.isRequired,
	isMinPrice: PropTypes.bool,
	currency: PropTypes.object,
	onClick: PropTypes.func,
	isSeatMap: PropTypes.bool,
	fullDate: PropTypes.string,
	selectedDate: PropTypes.string,
};

DateBig.defaultProps = {
	unavailableText: '',
};

export default DateBig;
