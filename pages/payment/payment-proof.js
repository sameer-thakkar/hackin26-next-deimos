/* Components/Containers */
import PaymentProofPage from 'Containers/desktop/paymentProofPage';
import { fetchItineraryDetails } from 'Thunks/itinerary';

const PaymentProof = props => {
	return <PaymentProofPage {...props} />;
};

PaymentProof.getInitialProps = async ({ query, store }) => {
	const { itineraryId, secureitineraryId } = query;
	await store.dispatch(
		fetchItineraryDetails({
			lang: 'en',
			piid: secureitineraryId,
			callback: () => {},
			microauthDetailsRequired: false,
		}),
	);
	return {
		secureitineraryId: secureitineraryId,
		itineraryId: itineraryId,
	};
};

export default PaymentProof;
