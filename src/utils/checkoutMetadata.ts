export const getPaxSelectionDataByTourId = ({ checkoutMetadata, tourId }) => {
	return checkoutMetadata?.[tourId]?.paxSelectionInstructions ?? null;
};

export const getCancellationPolicyByTourId = ({ checkoutMetadata, tourId }) => {
	return checkoutMetadata?.[tourId]?.cancellationPolicy ?? {};
};

export const getTicketValidityByTourId = ({ checkoutMetadata, tourId }) => {
	return checkoutMetadata?.[tourId]?.ticketValidity ?? {};
};
