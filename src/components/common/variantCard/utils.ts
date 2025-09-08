import type { TServicePoint } from 'Hooks/useVariantDescriptors';

export const getAddressLine = (point: TServicePoint | null) => {
	if (!point) return null;
	const d = point.addressDetails || {};
	const parts = [
		d.addressLine1,
		d.addressLine2,
		d.city,
		d.country,
		d.zip,
		d.landmark,
	]
		.filter(Boolean)
		.join(', ');
	return parts || point.googleMapLink;
};
