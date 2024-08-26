import { CheckoutPage } from 'Containers/mobile/crossSell/checkout';

import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';

const Checkout = () => {
	return <CheckoutPage />;
};

Checkout.getInitialProps = async ({ store }: any) => {
	await store.dispatch(changePage(PAGE_TYPE.CHECKOUT));
	return {};
};

export default Checkout;
