import Gen from './gen';

/**
 * Contains util functions related to `TimeSlot` model
 * All the functions take in `TimeSlot` as its input
 */
class TimeSlotUtils {
	/**
	 * @param availability  - just pass in the `TimeSlot` model
	 * @returns {string} `Sold Out`, `4 seats left` etc...
	 */
	static getSeatsLeftText({ availability }) {
		const { isLimited, seatsLeft } = availability;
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
	}

	/**
	 * @param availability  - just pass in the `TimeSlot` model
	 * @returns {boolean} true if sold out, false o.w
	 */
	static isSoldOut({ availability }) {
		const { isLimited, seatsLeft } = availability;
		return isLimited && seatsLeft === 0;
	}

	/**
	 * @param priceTag  - just pass in the `TimeSlot` model
	 * @returns {string} formatted price for the time slot
	 */
	static formatPrice({ priceTag }) {
		const { price, currency } = priceTag;
		return Gen.formatPrice(price, currency);
	}

	/**
	 * @param priceTag  - just pass in the `TimeSlot` model
	 * @returns {string} formatted original price for the time slot
	 */
	static formatOriginalPrice({ priceTag }) {
		const { originalPrice, currency } = priceTag;
		return Gen.formatPrice(originalPrice, currency);
	}

	/**
	 * @param priceTag  - just pass in the `TimeSlot` model
	 * @returns {boolean} true if `TimeSlot` has discount, false o.w
	 */
	static hasDiscount({ priceTag }) {
		const { discountInPercent } = priceTag;
		return discountInPercent > 0;
	}

	/**
	 * @param priceTag  - just pass in the `TimeSlot` model
	 * @returns {string} 'save x%' if `TimeSlot` has discount, empty string o.w
	 */
	static getDiscountText({ priceTag }) {
		const { discountInPercent } = priceTag;
		return discountInPercent > 0
			? `save ${discountInPercent.toFixed(0)}%`
			: '';
	}
}

export default TimeSlotUtils;
