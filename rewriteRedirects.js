const apiRewrites = [
	{
		source: '/feapi/:path*/',
		destination: '/api/:path*',
	},
	{
		source: '/3ds-verification/:piid/failure/',
		destination: '/api/3ds-verification/failure/:piid',
	},
	{
		source: '/3ds-verification/:piid/success/',
		destination: '/api/3ds-verification/success/:piid',
	},
	{
		source: '/verification/:piid/failure/',
		destination: '/api/verification/failure/:piid',
	},
	{
		source: '/verification/:piid/success/',
		destination: '/api/verification/success/:piid',
	},
	{
		source: '/login/token/',
		destination: '/api/login/token',
	},
];

const internalRewrites = [
	// experience page
	// Weird bug with nextJS. asPath with nested url is not accurate.
	// This is causing infinite redirection. Accurate query lang is not present in ctx object :/.
	{
		source: '/:lang/:slug/(.*)e-:id(\\d+)/',
		destination: '/:lang/tour/:id',
	},
	{ source: '/:slug/(.*)e-:id(\\d+)/', destination: '/en/tour/:id' },
	// https://github.com/vercel/next.js/issues/8757
	// { source: '/(.*)-c-:id(\\d+)', destination: '/category/:id' },
	{ source: '/:lang/(.*)c-:id(\\d+)/', destination: '/:lang/category/:id' },
	{ source: '/(.*)c-:id(\\d+)/', destination: '/en/category/:id' },
	// cities page
	{ source: '/:lang/(.*)city-:city/', destination: '/:lang/cities/:city' },
	{ source: '/(.*)city-:city/', destination: '/en/cities/:city' },
	{
		source: '/post-covid19-travelling-to-:country/',
		destination: '/post-covid-attraction-tracker/:country',
	},
];

const externalRewrites = [
	{
		source: '/covid-travel-restrictions/',
		destination: 'https://travel-tracker.netlify.app/',
	},
	// Enable multimatch https://github.com/vercel/next.js/blob/master/errors/invalid-multi-match.md
	{
		source: '/covid-travel-restrictions/:path*',
		destination: 'https://travel-tracker.netlify.app/:path*',
	},
	// Bug :- Multimatch should cover this but one next level path is not being rewrite
	// eg : /covid-travel-restrictions/../../.js is working fine but not /covid-travel-restrictions/spain
	{
		source: '/covid-travel-restrictions/:country/',
		destination: 'https://travel-tracker.netlify.app/:country/',
	},
	// Intentionally skipped adding trailing slash to destination, as it was causing api routes to be 404 on partners page.
	// netlify at the time didnt honor nextjs, trailing slash config.
	{
		source: '/partner/',
		destination: 'https://affiliate-tools.netlify.app',
	},
	{
		source: '/partner/:path*(/)?',
		destination: 'https://affiliate-tools.netlify.app/:path*',
	},
	{
		source: '/partner/:slug(/)?',
		destination: 'https://affiliate-tools.netlify.app/:slug',
	},
];

const oldURLToNewURLRedirects = [
	{
		source: '/:lang/tour/:id/:path*/',
		destination: '/:lang/redirect/e-:id/',
		permanent: true,
	},
	{
		source: '/tour/:id/:path*/',
		destination: '/redirect/e-:id/',
		permanent: true,
	},
	{
		source: '/:lang/tour/:id/',
		destination: '/:lang/redirect/e-:id/',
		permanent: true,
	},
	{
		source: '/tour/:id/',
		destination: '/redirect/e-:id/',
		permanent: true,
	},
	{
		source: '/:lang/category/:id/:path*/',
		destination: '/:lang/-c-:id/',
		permanent: true,
	},
	{
		source: '/:lang/category/:id/',
		destination: '/:lang/-c-:id/',
		permanent: true,
	},
	{
		source: '/category/:id/:path*/',
		destination: '/-c-:id/',
		permanent: true,
	},
	{
		source: '/category/:id/',
		destination: '/-c-:id/',
		permanent: true,
	},
	{
		source: '/:lang/cities/:city_name/',
		destination: '/:lang/tours-city-:city_name/',
		permanent: true,
	},
	{
		source: '/cities/:city_name/',
		destination: '/tours-city-:city_name/',
		permanent: true,
	},
];

const redirects = [
	{
		source:
			'/post-covid19-travelling-to-:redirected_country(france|germany|italy|malaysia|singapore|spain|thailand|turkey|united-kingdom|united-states-of-america|china|mexico|austria|japan|hong-kong|greece|russia|canada|poland|netherlands|saudi-arabia|croatia|india|portugal|ukraine|indonesia|south-korea|vietnam|denmark|ireland|south-africa|switzerland|bulgaria|australia|belgium|egypt|argentina|brazil)/',
		destination: '/covid-travel-restrictions/:redirected_country',
		permanent: true,
	},
	{
		source: '/vendor/onboarding/',
		destination: '/supply-partner/register',
		permanent: true,
	},
	{
		source: '/supply-partner/onboarding/',
		destination: '/supply-partner/register',
		permanent: true,
	},
	{
		source: '/top-tourist-destinations-table',
		destination:
			'https://airtable.com/embed/shre7qZ3jdTXcHIzq?backgroundColor=gray&viewControls=on',
		permanent: true,
	},
	{
		source: '/help/attractions-tracker',
		destination: '/post-covid-19-tourist-attractions-reopening',
		permanent: true,
	},
	{
		source: '/r/:slug*/',
		destination: 'https://links.headout.com/:slug*',
		permanent: true,
	},
];

module.exports = {
	apiRewrites,
	internalRewrites,
	externalRewrites,
	oldURLToNewURLRedirects,
	redirects,
};
