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

export const searchInputFocusHandler = ({
	searchInput,
	timeout,
}: {
	searchInput: HTMLElement;
	timeout: number;
}) => {
	// Fix for ios device - faking a input focus
	const input = document.createElement('input');
	input.style.position = 'fixed';
	input.style.top = '0';
	input.style.opacity = '0';
	input.autocomplete = 'off';

	window.document.body.appendChild(input);
	input.focus();

	setTimeout(() => {
		searchInput?.focus();
		window.document.body.removeChild(input);
	}, timeout);
};
