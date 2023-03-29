export const doesCityMatchesQuery = ({
	query,
	cityResult,
}: {
	query: string;
	cityResult: { displayName: string };
}) => {
	if (!cityResult) return false;

	const trimmedQuery = query.trim().toLowerCase();
	return (
		trimmedQuery.length > 2 &&
		cityResult.displayName.toLowerCase().startsWith(trimmedQuery)
	);
};
