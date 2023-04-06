import { formatPrice } from './gen';

/**
 * @param timeSlot  - just pass in the `TimeSlot` model
 * @returns {string} `Sold Out`, `4 seats left` etc...
 */
export const getSeatsLeftText = (timeSlot: any) => {
	const {
		availability: { isLimited, seatsLeft },
	} = timeSlot;
	let seatsText = '';
	if (isLimited) {
		if (seatsLeft === 0) {
			seatsText = 'Sold Out';
		} else if (seatsLeft === 1) {
			seatsText = '1 seat left';
		} else if (seatsLeft < 10) {
			seatsText = `${seatsLeft} seats left`;
		}
	}
	return seatsText;
};

/**
 * @param timeSlot  - just pass in the `TimeSlot` model
 * @returns {boolean} true if sold out, false o.w
 */
export const isSoldOut = (timeSlot: any) => {
	const {
		availability: { isLimited, seatsLeft },
	} = timeSlot;
	return isLimited && seatsLeft === 0;
};

/**
 * @param timeSlot  - just pass in the `TimeSlot` model
 * @returns {string} formatted price for the time slot
 */
export const formatTimeSlotPrice = (timeSlot: any) => {
	if (!timeSlot) return '';
	const {
		priceTag: { price, currency },
	} = timeSlot;
	return formatPrice(price, currency);
};

/**
 * @param timeSlot  - just pass in the `TimeSlot` model
 * @returns {string} formatted original price for the time slot
 */
export const formatOriginalPrice = (timeSlot: any) => {
	if (!timeSlot) return '';
	const {
		priceTag: { originalPrice, currency },
	} = timeSlot;
	return formatPrice(originalPrice, currency);
};

/**
 * @param timeSlot  - just pass in the `TimeSlot` model
 * @returns {boolean} true if `TimeSlot` has discount, false o.w
 */
export const hasDiscount = (timeSlot: any) => {
	if (!timeSlot) return false;
	const {
		priceTag: { discountInPercent },
	} = timeSlot;
	return discountInPercent > 0;
};

/**
 * @param timeSlot  - just pass in the `TimeSlot` model
 * @returns {string} 'save x%' if `TimeSlot` has discount, empty string o.w
 */
export const getDiscountText = (timeSlot: any) => {
	if (!timeSlot) return '';
	const {
		priceTag: { discountInPercent },
	} = timeSlot;
	return discountInPercent > 0 && !isNaN(discountInPercent)
		? `save ${Math.floor(discountInPercent)}%`
		: '';
};
