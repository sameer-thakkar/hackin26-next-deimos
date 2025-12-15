import PaymentProofPage from 'Containers/desktop/paymentProofPage';

import { fetchItineraryDetails } from 'Thunks/itinerary';
import { fetchPaxTypes } from 'Thunks/paxStore';

const PaymentProof = (props: any) => {
	return <PaymentProofPage {...props} />;
};

PaymentProof.getInitialProps = async ({ query, store }: any) => {
	const { itineraryId, secureItineraryId, lang } = query;

	await store.dispatch(
		fetchItineraryDetails({
			lang: lang || 'en',
			piid: secureItineraryId,
			callback: () => {},
		}),
	);
	await store.dispatch(fetchPaxTypes(lang || 'en'));
	return {
		secureItineraryId: secureItineraryId,
		itineraryId: itineraryId,
	};
};

export default PaymentProof;
