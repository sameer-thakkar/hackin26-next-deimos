import type { TProductCardDescriptor } from '@headout/espeon/components/ProductCard';

import { ProductDescriptor } from 'Components/common/descriptors/interface';

import { CANCELLATION_CODES } from './constants';
import type { TExtractProductCardDescriptors } from './types';

/**
 * Build product card descriptors (cancellation + duration) for the grid/mini cards.
 *
 * For DURATION we prefer the `description` (e.g. "2 hours") and fall back to
 * `displayName`; for FLEXIBLE_DURATION we use `displayName` (e.g. "Flexible duration").
 * Icons come from the BE-provided `iconUrl`.
 */
export const extractProductCardDescriptors: TExtractProductCardDescriptors = ({
	descriptors,
	cancellationLabelClassName,
}) => {
	if (!descriptors?.length) return undefined;

	const result: TProductCardDescriptor[] = [];

	const cancellation = descriptors.find(
		d => d.code != null && CANCELLATION_CODES.includes(d.code),
	);
	if (cancellation?.displayName) {
		result.push({
			iconUrl: cancellation.iconUrl,
			label: cancellation.displayName,
			labelClassName: cancellationLabelClassName,
		});
	}

	const duration = descriptors.find(
		d =>
			d.code === ProductDescriptor.DURATION ||
			d.code === ProductDescriptor.FLEXIBLE_DURATION,
	);
	if (duration) {
		const label =
			duration.code === ProductDescriptor.DURATION && duration.description
				? duration.description
				: duration.displayName;
		if (label) {
			result.push({
				iconUrl: duration.iconUrl,
				label,
			});
		}
	}

	return result.length > 0 ? result : undefined;
};
