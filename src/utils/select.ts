import { isHeadoutHost } from './hostUtils';
import {
	isFilterPropertiesFlow,
	isGuidedTourFlow,
	isHopOnHopOffFlow,
	isSingleVariantProduct,
} from './productUtils';

export const checkSelectPageExperimentEligibility = ({
	product,
	currentUrl,
}: {
	product: any;
	currentUrl: string;
}) =>
	isSingleVariantProduct(product) ||
	isFilterPropertiesFlow(product) ||
	isGuidedTourFlow(product) ||
	isHopOnHopOffFlow(product) ||
	isHeadoutHost(currentUrl);
