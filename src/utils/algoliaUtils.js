export const getAlgoliaIndexSetting = (searchableAttribute, hitsPerPage) => ({
	hitsPerPage,
	restrictSearchableAttributes: searchableAttribute,
	typoTolerance: 'min',
});
