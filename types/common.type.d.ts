type TStaticStringLabels = typeof import('Static/labels/english')['EN'] &
	import('react-localization').LocalizedStringsMethods;

/**
 * Experimentation/A/B testing information from Algolia search.
 * Contains details about which variant (control/treatment) this result belongs to.
 */
interface IExperimentationInfo {
	abTestId?: number;
	abTestVariantId?: number;
	variantDescription?: string;
}
