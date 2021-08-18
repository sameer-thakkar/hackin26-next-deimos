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
	priceAsString,
	cutPriceAsString,
	localSymbol,
	isMinPrice,
	unavailableText,
	onClick,
	isSoldOut = false,
	isComparisonTable,
}) => {
	const hasLocalSymbol = !!(localSymbol && localSymbol.length === 1);
	const cutPriceDiv = cutPriceAsString ? (
		<div className='cut-price'>
			<span>
				{formatPrice(cutPriceAsString, {
					localSymbol: hasLocalSymbol ? localSymbol : '',
				})}
			</span>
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
						<span>
							{formatPrice(priceAsString, {
								localSymbol: hasLocalSymbol ? localSymbol : '',
							})}
						</span>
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

DateBig.defaultProps = {
	unavailableText: '',
};

export default DateBig;
