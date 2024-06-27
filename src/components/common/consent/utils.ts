const FALLBACK_HIDE_COUNTRIES: Array<string> = ['US'];

export const getConsentFallback = ({
	countryCode,
}: {
	countryCode: string;
}) => {
	if (FALLBACK_HIDE_COUNTRIES.includes(countryCode)) return false; // hide banner

	return true; // show banner
};
