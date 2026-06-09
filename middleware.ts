import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import {
	getMiddlewareRedirect,
	LANGUAGE_COOKIE,
} from 'Utils/app/middlewareRedirects';

export function middleware(request: NextRequest) {
	const redirect = getMiddlewareRedirect(
		request.nextUrl,
		request.headers.get('host') ?? '',
		{
			acceptLanguageHeader: request.headers.get('accept-language'),
			cookieLang: request.cookies
				.get('content_lang')
				?.value?.toLowerCase(),
			isUABot: request.headers.get('x-bot') === 'true',
		},
	);

	if (!redirect) {
		const headers = new Headers(request.headers);
		headers.set(
			'x-original-path',
			request.nextUrl.pathname + request.nextUrl.search,
		);
		return NextResponse.next({ request: { headers } });
	}

	const targetUrl = request.nextUrl.clone();
	targetUrl.href = redirect.destination.startsWith('http')
		? redirect.destination
		: new URL(redirect.destination, request.url).toString();

	const response = NextResponse.redirect(
		targetUrl,
		redirect.permanent ? 301 : 302,
	);

	if (redirect.languageCookie) {
		response.cookies.set(
			LANGUAGE_COOKIE.CONTENT_LANG,
			redirect.languageCookie,
			{
				path: '/',
			},
		);
		response.cookies.set(
			LANGUAGE_COOKIE.GOOGLE_TRANSLATE,
			`/en/${redirect.languageCookie}`,
			{
				path: '/',
			},
		);
	}

	return response;
}

export const config = {
	matcher: [
		'/((?!api|feapi|_next/static|_next/image|favicon.ico|static|html).*)',
	],
};
