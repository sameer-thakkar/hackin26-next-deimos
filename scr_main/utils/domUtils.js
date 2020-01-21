/* eslint-disable import/prefer-default-export */

export const getBookingHeaderHeight = () => {
	const headerNode = document.getElementsByClassName(
		'header-component-wrapper',
	)[0];
	return headerNode.offsetHeight;
};

export const getMobileHeaderHeight = () => {
	const headerNode = document.querySelector('.mobile-header');
	return headerNode.offsetHeight;
};

export const getFirstBookingUserFieldErrorNode = () =>
	document.getElementsByClassName('booking-user-field-error')[0];
