import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

const TIME = {
	SECONDS_IN_DAY: 60 * 60 * 24,
	SECONDS_IN_HOUR: 60 * 60,
	SECONDS_IN_MINUTE: 60,
};

const appRouterRoutes = ['privacy-policy'];

const setAppRouterHeaders = ({
	response,
	searchParams,
	pathname,
}: {
	response: NextResponse<unknown>;
	searchParams: URLSearchParams;
	pathname: string;
}) => {
	const queryObject = Object.fromEntries(searchParams.entries());
	response.headers.set('x-query', JSON.stringify(queryObject));
	response.headers.set('x-pathname', pathname);
};

export async function middleware(request: NextRequest) {
	const { headers, nextUrl } = request;
	const { searchParams, pathname } = nextUrl;
	const lang = searchParams.get('lang');

	if (
		pathname &&
		pathname.includes('/attractions/') &&
		!pathname.includes('-e-')
	) {
		const pathnames = pathname.split('/');
		const attractionsIndex = pathnames.findIndex(v => v === 'attractions');
		const pathSuffix =
			attractionsIndex === -1 || attractionsIndex === pathnames.length - 1
				? ''
				: `${pathnames[attractionsIndex + 1]}/`;

		const langParam = lang ? `${lang}/` : '';
		const redirectUrl = nextUrl;
		redirectUrl.pathname = `${langParam}places-to-visit/${pathSuffix}`;
		return NextResponse.redirect(redirectUrl, { status: 301 });
	}

	const UNSUPPORTED_LANGUAGE_CODES = ['ja', 'zh-hans', 'zh-hant'];

	if (lang && UNSUPPORTED_LANGUAGE_CODES.includes(lang)) {
		return NextResponse.next({ status: 404 });
	}

	const isBotHeader = headers.get('x-bot') === 'true';
	const isBotQuery = searchParams.has('bot');
	const isBot = isBotQuery || isBotHeader;
	const isBookingFlow = /\/book\//.test(pathname);
	const isAPIRoute = /\/(fe)?api\//.test(pathname);

	const response = NextResponse.next();

	if (isBot) {
		/**
		 * Cookies generate Cache Keys, Bots anyways discards these
		 * but our CDN will still make copies of different cookie value combination
		 * removing helps improve the CDN Hit ratio for bots.
		 */
		response.headers.delete('Set-Cookie');
	}

	if (!isAPIRoute && !isBookingFlow) {
		const isDiscoveryPage = /(-e-|-c-|-ca-|-sc-)\d+|-city-[a-z]+/.test(
			pathname,
		);

		const staleIfErrorTTL = TIME.SECONDS_IN_DAY * 1;
		let staleWhileRevalidateTTL: number = TIME.SECONDS_IN_DAY * 1; // regular user staleness ttl
		let maxAge: number | null = null;

		if (isBot) {
			staleWhileRevalidateTTL = TIME.SECONDS_IN_DAY * 7;
			maxAge = TIME.SECONDS_IN_DAY * 4;
		}

		if (isDiscoveryPage && !isBot) {
			maxAge = TIME.SECONDS_IN_HOUR * 4;
		}

		const swrCacheCtrl = `stale-while-revalidate=${staleWhileRevalidateTTL}`;
		const sieCacheCtrl = `stale-if-error=${staleIfErrorTTL}`;
		const maxAgeCacheCtrl = maxAge ? `max-age=${maxAge}` : '';

		const cacheCtrlHeader = [
			'public',
			swrCacheCtrl,
			sieCacheCtrl,
			maxAgeCacheCtrl,
		]
			.filter(c => c)
			.join(', ');

		response.headers.set('Cache-Control', cacheCtrlHeader);
	}

	const isAppRouterRoute = appRouterRoutes.some(route =>
		pathname.includes(route),
	);

	if (isAppRouterRoute) {
		const pathnames = pathname.split('/').filter(Boolean);
		// need to find something better than this, this wouldn't work with pages with nested paths
		const hasLang = pathnames.length > 1;

		if (!hasLang) {
			const newUrl = request.nextUrl.clone();
			newUrl.pathname = `/en${pathname}`;
			newUrl.searchParams.set('isFallbackLang', 'true');
			const response = NextResponse.rewrite(newUrl);
			setAppRouterHeaders({
				response,
				searchParams: newUrl.searchParams,
				pathname: newUrl.pathname,
			});
			return response;
		}

		setAppRouterHeaders({
			response,
			searchParams,
			pathname,
		});
	}

	response.headers.set('x-source', 'm');

	return response;
}
