import * as Prismic from '@prismicio/client';

const apiEndpoint = 'https://mystique.cdn.prismic.io/api/v2';

// -- Client method to query Prismic
// Avoids reinitializing an API connection for every query, handling instead with a Client object
let frontClient;

export function PrismicClient(req = null) {
	if (!req && frontClient) return frontClient; // Prevents generating new instances for client side since we don't need the refreshed request object.

	const client = Prismic.createClient(apiEndpoint);

	frontClient = client;
	return frontClient;
}
