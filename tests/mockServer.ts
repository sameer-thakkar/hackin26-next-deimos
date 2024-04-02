import { rest } from 'msw';
import { setupServer } from 'msw/node';

type restMethods =
	| 'head'
	| 'get'
	| 'post'
	| 'put'
	| 'delete'
	| 'patch'
	| 'options';

const server = setupServer();
const requestHandler = rest;

export const mockAPICall = ({
	method = 'get',
	url,
	status = 200,
	response,
}: {
	method?: restMethods;
	url: string;
	status?: number;
	response: Record<string, string | number | boolean | any>;
}) => {
	server.use(
		requestHandler[method](url, (_, res, ctx) =>
			res(ctx.status(status), ctx.json(response)),
		),
	);
};

beforeAll(() =>
	server.listen({
		onUnhandledRequest: ({ method, url }) => {
			if (!url.pathname.startsWith('/api')) {
				throw new Error(`Unhandled ${method} request to ${url}`);
			}
		},
	}),
);

// Reset any request handlers that we may add during the tests,
// so they don't affect other tests.
afterEach(() => server.resetHandlers());

// Clean up after the tests are finished.
afterAll(() => server.close());
