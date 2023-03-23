import Prismic from 'prismic-javascript';

export const apiEndpoint = 'https://mystique.cdn.prismic.io/api/v2';
export const accessToken = '';

// -- Client method to query Prismic
// Avoids reinitializing an API connection for every query, handling instead with a Client object
let frontClient;

export const PrismicClient = (req = null) => {
	if (!req && frontClient) return frontClient; // Prevents generating new instances for client side since we don't need the refreshed request object.

	// Reinitializes Client only if there's a req object present, which is used for Previews
	const options = {
		...(req && { req }),
		...(accessToken && { accessToken }),
	};
	frontClient = Prismic.client(apiEndpoint, options);
	// Connects to the given repository to facilitate data queries
	return frontClient;
};
