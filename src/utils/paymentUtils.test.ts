import { hasRedirectedFromPaymentFlow } from './paymentUtils';

describe('test payment utilities', () => {
	it('util > hasRedirectedFromPaymentFlow', () => {
		const adyenRedirectLocation = {
			search: '?date=2024-03-26&pax.adult=1&pax.child=0&pax.infant=0&time=10%3A30%3A00&tourId=17000&variantId=17170&redirect=3DS_FAILURE&secureId=FLu2AaH==&redirectResult=Ab02b4',
		};
		const checkoutRedirectedLocation = {
			search: '?date=2024-03-26&pax.adult=1&pax.student=0&pax.youth=0&time=10%3A30%3A00&tourId=17003&variantId=16986&redirect=3DS_FAILURE&secureId=secureidddd==&cko-session-id=sessssionid',
		};

		expect(
			hasRedirectedFromPaymentFlow(checkoutRedirectedLocation),
		).toBeTruthy();
		expect(
			hasRedirectedFromPaymentFlow({
				search: 'date=2024-03-26&pax.adult=1&pax.student=0&pax.youth=0&time=10%3A30%3A00',
			}),
		).toBeFalsy();
		expect(
			hasRedirectedFromPaymentFlow(adyenRedirectLocation),
		).toBeTruthy();
		expect(
			hasRedirectedFromPaymentFlow({
				search: 'date=2024-03-26&pax.adult=1&pax.student=0&pax.youth=0&time=10%3A30%3A00',
			}),
		).toBeFalsy();
	});
});
