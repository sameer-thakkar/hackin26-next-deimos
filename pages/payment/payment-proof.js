/* Components/Containers */
import PaymentProofPage from 'Containers/desktop/paymentProofPage';
import { fetchItineraryDetails } from 'Thunks/itinerary';

const PaymentProof = props => {
	return <PaymentProofPage {...props} />;
};

PaymentProof.getInitialProps = async ({ query, store }) => {
	const { itineraryId, secureItineraryId } = query;
	await store.dispatch(
		fetchItineraryDetails({
			lang: 'en',
			piid: secureItineraryId,
			callback: () => {},
			microauthDetailsRequired: false,
		}),
	);
	return {
		secureItineraryId: secureItineraryId,
		itineraryId: itineraryId,
	};
};

export default PaymentProof;
