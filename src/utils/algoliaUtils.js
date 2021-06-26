export const getAlgoliaIndexSetting = (
	searchableAttribute,
	hitsPerPage,
	isLocationSpecificSearchResults = false,
) => ({
	hitsPerPage,
	restrictSearchableAttributes: searchableAttribute,
	typoTolerance: 'min',
	...(isLocationSpecificSearchResults && {
		aroundLatLngViaIP: 'true',
		aroundRadius: 'all',
	}),
});
