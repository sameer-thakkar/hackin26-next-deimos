const apiRewrites = [
	{
		source: '/metrics',
		destination: '/api/metrics',
	},
	{
		source: '/feapi/:path*/',
		destination: '/api/:path*',
	},
	{
		source: '/verification/:piid/success/',
		destination: '/api/verification/success/:piid',
	},
	{
		source: '/login/token/',
		destination: '/api/login/token',
	},
	// Ensures NGINX defined routes runs locally.
	...(process.env.NEXT_PUBLIC_NODE_ENV === 'development'
		? [
				{
					source: '/api/:path*/',
					destination: `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/:path*/`,
				},
				{
					source: '/seatmap/:path*(/)?',
					destination: `${process.env.NEXT_PUBLIC_API_BASE_URL}/seatmap/:path*`,
				},
				{
					source: '/assets/css/seatmap/:path*(/)?',
					destination: `${process.env.NEXT_PUBLIC_API_BASE_URL}/assets/css/seatmap/:path*`,
				},
				{
					source: '/assets/js/seatmap/:path*(/)?',
					destination: `${process.env.NEXT_PUBLIC_API_BASE_URL}/assets/js/seatmap/:path*`,
				},
		  ]
		: []),
];

const internalRewrites = [
	// Next.js data fetches use `/_next/data/:buildId/*.json`. Public SEO rewrites below
	// match paths without a `.json` tail or with different final segments (`p-2` vs
	// `p-2.json`, `filter-x` vs `filter-x.json`, etc.), so data requests skipped rewrites
	// and GSSP missed `query` params. Mirror every internal SEO rule in the same order.
	// experience (tour)
	{
		source: '/_next/data/:buildId/:lang/:slug/(.*)e-:id(\\d+).json',
		destination: '/_next/data/:buildId/:lang/tour/:id.json',
	},
	{
		source: '/_next/data/:buildId/:slug/(.*)e-:id(\\d+).json',
		destination:
			'/_next/data/:buildId/en/tour/:id.json?isRWFallbackLang=true',
	},
	{
		source: '/_next/data/:buildId/:lang/bilink-generator.json',
		destination: '/_next/data/:buildId/bilink-generator.json',
	},
	// collection
	{
		source: '/_next/data/:buildId/:lang/(.*)-c-:id(\\d+).json',
		destination: '/_next/data/:buildId/:lang/collection/:id.json',
	},
	{
		source: '/_next/data/:buildId/(.*)-c-:id(\\d+).json',
		destination:
			'/_next/data/:buildId/en/collection/:id.json?isRWFallbackLang=true',
	},
	// category (city-scoped)
	{
		source: '/_next/data/:buildId/:lang/(.*)-ca-:id(\\d+)~:cityId(\\d+).json',
		destination:
			'/_next/data/:buildId/:lang/category/:id.json?cityId=:cityId',
	},
	{
		source: '/_next/data/:buildId/(.*)-ca-:id(\\d+)~:cityId(\\d+).json',
		destination:
			'/_next/data/:buildId/en/category/:id.json?cityId=:cityId&isRWFallbackLang=true',
	},
	// subcategory
	{
		source: '/_next/data/:buildId/:lang/(.*)-sc-:id(\\d+)~:cityId(\\d+).json',
		destination:
			'/_next/data/:buildId/:lang/subcategory/:id.json?cityId=:cityId',
	},
	{
		source: '/_next/data/:buildId/(.*)-sc-:id(\\d+)~:cityId(\\d+).json',
		destination:
			'/_next/data/:buildId/en/subcategory/:id.json?cityId=:cityId&isRWFallbackLang=true',
	},
	// global category
	{
		source: '/_next/data/:buildId/:lang/(.*)-glca-:id(\\d+).json',
		destination: '/_next/data/:buildId/:lang/category/:id.json',
	},
	{
		source: '/_next/data/:buildId/(.*)-glca-:id(\\d+).json',
		destination:
			'/_next/data/:buildId/en/category/:id.json?isRWFallbackLang=true',
	},
	// global subcategory
	{
		source: '/_next/data/:buildId/:lang/(.*)-glsc-:id(\\d+).json',
		destination: '/_next/data/:buildId/:lang/subcategory/:id.json',
	},
	{
		source: '/_next/data/:buildId/(.*)-glsc-:id(\\d+).json',
		destination:
			'/_next/data/:buildId/en/subcategory/:id.json?isRWFallbackLang=true',
	},
	// TTD Grid Landing Pages
	{
		source: '/_next/data/:buildId/:lang/(.*)-ttd-:id(\\d+).json',
		destination: '/_next/data/:buildId/:lang/ttd/:id.json',
	},
	{
		source: '/_next/data/:buildId/(.*)-ttd-:id(\\d+).json',
		destination:
			'/_next/data/:buildId/en/ttd/:id.json?isRWFallbackLang=true',
	},
	// cities sitemap (lang) — longest match first
	{
		source: '/_next/data/:buildId/:lang/cities/filter-:filter/p-:page(\\d+).json',
		destination:
			'/_next/data/:buildId/:lang/cities/sitemap/:filter/:page.json',
	},
	{
		source: '/_next/data/:buildId/:lang/cities/filter-:filter.json',
		destination: '/_next/data/:buildId/:lang/cities/sitemap/:filter.json',
	},
	{
		source: '/_next/data/:buildId/:lang/cities.json',
		destination: '/_next/data/:buildId/:lang/cities/sitemap.json',
	},
	// cities sitemap (no lang in URL)
	{
		source: '/_next/data/:buildId/cities/filter-:filter/p-:page(\\d+).json',
		destination: '/_next/data/:buildId/cities/sitemap/:filter/:page.json',
	},
	{
		source: '/_next/data/:buildId/cities/filter-:filter.json',
		destination: '/_next/data/:buildId/cities/sitemap/:filter.json',
	},
	{
		source: '/_next/data/:buildId/cities.json',
		destination: '/_next/data/:buildId/cities/sitemap.json',
	},
	// persona
	{
		source: '/_next/data/:buildId/:lang/(.*)city-:city/(.*)-p-:personaId.json',
		destination: '/_next/data/:buildId/:lang/cities/:city/:personaId.json',
	},
	{
		source: '/_next/data/:buildId/(.*)-city-:city/(.*)-p-:personaId.json',
		destination:
			'/_next/data/:buildId/en/cities/:city/:personaId.json?isRWFallbackLang=true',
	},
	// cities landing (city- slug)
	{
		source: '/_next/data/:buildId/:lang/(.*)city-:city(\\D+).json',
		destination: '/_next/data/:buildId/:lang/cities/:city.json',
	},
	{
		source: '/_next/data/:buildId/(.*)-city-:city(\\D+).json',
		destination:
			'/_next/data/:buildId/en/cities/:city.json?isRWFallbackLang=true',
	},
	// places to visit
	{
		source: '/_next/data/:buildId/:lang/(.*)-pv-:city(\\D+).json',
		destination: '/_next/data/:buildId/:lang/places-to-visit/:city.json',
	},
	{
		source: '/_next/data/:buildId/(.*)-pv-:city(\\D+).json',
		destination:
			'/_next/data/:buildId/en/places-to-visit/:city.json?isRWFallbackLang=true',
	},
	{
		source: '/_next/data/:buildId/post-covid19-travelling-to-:country.json',
		destination:
			'/_next/data/:buildId/post-covid-attraction-tracker/:country.json',
	},
	{
		source: '/_next/data/:buildId/tours/:city.json',
		destination:
			'/_next/data/:buildId/en/tours/:city.json?isRWFallbackLang=true',
	},
	// experience page
	// Weird bug with nextJS. asPath with nested url is not accurate.
	// This is causing infinite redirection. Accurate query lang is not present in ctx object :/.
	{
		source: '/:lang/:slug/(.*)e-:id(\\d+)',
		destination: '/:lang/tour/:id',
	},
	{
		source: '/:lang/bilink-generator',
		destination: '/bilink-generator',
	},
	{
		source: '/:slug/(.*)e-:id(\\d+)',
		destination: '/en/tour/:id?isRWFallbackLang=true',
	},
	// https://github.com/vercel/next.js/issues/8757
	// Collection Pages
	{
		source: '/:lang/(.*)-c-:id(\\d+)',
		destination: '/:lang/collection/:id',
	},
	{
		source: '/(.*)-c-:id(\\d+)',
		destination: '/en/collection/:id?isRWFallbackLang=true',
	},
	// Category Pages
	{
		source: '/:lang/(.*)-ca-:id(\\d+)~:cityId(\\d+)',
		destination: '/:lang/category/:id?cityId=:cityId',
	},
	{
		source: '/(.*)-ca-:id(\\d+)~:cityId(\\d+)',
		destination: '/en/category/:id?cityId=:cityId&isRWFallbackLang=true',
	},
	// Sub-Category Pages
	{
		source: '/:lang/(.*)-sc-:id(\\d+)~:cityId(\\d+)',
		destination: '/:lang/subcategory/:id?cityId=:cityId',
	},
	{
		source: '/(.*)-sc-:id(\\d+)~:cityId(\\d+)',
		destination: '/en/subcategory/:id?cityId=:cityId&isRWFallbackLang=true',
	},
	// Global Category Pages
	{
		source: '/:lang/(.*)-glca-:id(\\d+)',
		destination: '/:lang/category/:id',
	},
	{
		source: '/(.*)-glca-:id(\\d+)',
		destination: '/en/category/:id?isRWFallbackLang=true',
	},
	// Global Sub-Category Pages
	{
		source: '/:lang/(.*)-glsc-:id(\\d+)',
		destination: '/:lang/subcategory/:id',
	},
	{
		source: '/(.*)-glsc-:id(\\d+)',
		destination: '/en/subcategory/:id?isRWFallbackLang=true',
	},
	// TTD Grid Landing Pages
	{
		source: '/:lang/(.*)-ttd-:id(\\d+)',
		destination: '/:lang/ttd/:id',
	},
	{
		source: '/(.*)-ttd-:id(\\d+)',
		destination: '/en/ttd/:id?isRWFallbackLang=true',
	},
	// Cities Sitemap Pages
	{
		source: '/:lang/cities/filter-:filter/p-:page([0-9]+)',
		destination: '/:lang/cities/sitemap/:filter/:page',
	},
	{
		source: '/:lang/cities/filter-:filter',
		destination: '/:lang/cities/sitemap/:filter',
	},
	{
		source: '/:lang/cities',
		destination: '/:lang/cities/sitemap',
	},
	{
		source: '/cities/filter-:filter/p-:page([0-9]+)',
		destination: '/cities/sitemap/:filter/:page',
	},
	{
		source: '/cities/filter-:filter',
		destination: '/cities/sitemap/:filter',
	},
	{
		source: '/cities',
		destination: '/cities/sitemap',
	},
	// Persona Pages
	{
		source: '/:lang/(.*)city-:city/(.*)-p-:personaId',
		destination: '/:lang/cities/:city/:personaId',
	},
	{
		source: '/(.*)-city-:city/(.*)-p-:personaId',
		destination: '/en/cities/:city/:personaId?isRWFallbackLang=true',
	},
	// Cities Pages
	{
		source: '/:lang/(.*)city-:city(\\D+)',
		destination: '/:lang/cities/:city',
	},
	{
		source: '/(.*)-city-:city(\\D+)',
		destination: '/en/cities/:city?isRWFallbackLang=true',
	},
	// Places to Visit pages
	{
		source: '/:lang/(.*)-pv-:city(\\D+)',
		destination: '/:lang/places-to-visit/:city',
	},
	{
		source: '/(.*)-pv-:city(\\D+)',
		destination: '/en/places-to-visit/:city?isRWFallbackLang=true',
	},
	{
		source: '/post-covid19-travelling-to-:country',
		destination: '/post-covid-attraction-tracker/:country',
	},
	// Tours Pages
	{
		source: '/tours/:city',
		destination: '/en/tours/:city?isRWFallbackLang=true',
	},
	// /campaign/:campaignId is a generic alias for /creators-campaign/:campaignId.
	// The rewrite keeps the original URL in the browser (no redirect).
	{
		source: '/campaign/:campaignId',
		destination: '/creators-campaign/:campaignId',
	},
];

// Add in server.js too
// Remember the trailing slash, otherwise it won't work and go to the homepage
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
	// netlify at the time didn't honor nextJS, trailing slash config.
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
	{
		source: '/themeparkexplorers-recommend/',
		destination: 'https://themeparkguys.framer.website/',
	},
	{
		source: '/northsouthtravels-recommend/',
		destination: 'https://own-system-563968.framer.app/',
	},
	{
		source: '/ivelina-recommend/',
		destination: 'https://input-fence-066519.framer.app/',
	},
	{
		source: '/wanderfest-uae/:path*',
		destination: 'https://wanderfest.framer.website/:path*',
	},
	// brand pages
	{
		source: '/careers/:path*',
		destination:
			'http://headout-hobrandpages.headout-hobrandpages.svc.cluster.local:80/careers/:path*',
	},
	{
		source: '/about-us/',
		destination: 'https://headout.framer.website/about-us/',
	},
	{
		source: '/headout-reviews/',
		destination: 'https://headout.framer.website/headout-reviews/',
	},
	//disneyland
	{
		source: '/disneylandparis/:path*',
		destination:
			'https://headout.framer.website/partnership/disneyland-paris/:path*',
	},
	{
		source: '/newsroom/',
		destination: 'https://headout.framer.website/newsroom/',
	},
	{
		source: '/news/:path*',
		destination: 'https://headout.framer.website/news/:path*',
	},
	{
		source: '/newsroom/headout-has-acquired-yc-backed-dabble-to-bring-ai-to-real-life-experiences/',
		destination:
			'https://headout.framer.website/news/headout-has-acquired-yc-backed-dabble-to-bring-ai-to-real-life-experiences',
	},
	//mastercard
	{
		source: '/priceless/:path*',
		destination:
			'https://headout.framer.website/partnership/mastercard/:path*',
	},
	// non-standard TnCs
	{
		source: '/termsofuse/:path*',
		destination: 'https://headout.framer.website/termsofuse/:path*',
	},
	//hub
	{
		source: '/hub/magic-listing/',
		destination: 'https://headout.framer.website/hub/magic-listing',
	},
	//partnerships
	{
		source: '/goniyo/',
		destination: 'https://headout.framer.website/partnership/goniyo',
	},
	{
		source: '/cityrama/',
		destination:
			'https://headout.framer.website/partnership/cityrama/lisbon',
	},
	{
		source: '/cityrama/lisbon/',
		destination:
			'https://headout.framer.website/partnership/cityrama/lisbon',
	},
	{
		source: '/cityrama/porto/',
		destination:
			'https://headout.framer.website/partnership/cityrama/porto',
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
	// Category to Collection Page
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

	// Correct Collection Path
	{
		source: '/:lang/collection/:id/:path*/',
		destination: '/:lang/-c-:id/',
		permanent: true,
	},
	{
		source: '/:lang/collection/:id/',
		destination: '/:lang/-c-:id/',
		permanent: true,
	},
	{
		source: '/collection/:id/:path*/',
		destination: '/-c-:id/',
		permanent: true,
	},
	{
		source: '/collection/:id/',
		destination: '/-c-:id/',
		permanent: true,
	},
];

const redirects = [
	{
		source: '/post-covid19-travelling-to-:redirected_country(france|germany|italy|malaysia|singapore|spain|thailand|turkey|united-kingdom|united-states-of-america|china|mexico|austria|japan|hong-kong|greece|russia|canada|poland|netherlands|saudi-arabia|croatia|india|portugal|ukraine|indonesia|south-korea|vietnam|denmark|ireland|south-africa|switzerland|bulgaria|australia|belgium|egypt|argentina|brazil)/',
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
	{
		source: '/places-to-visit',
		destination: '/cities',
		permanent: true,
	},
	{
		source: '/login/creators',
		destination: `${process.env.NEXT_PUBLIC_CREATOR_TOOL_URL}/login`,
		permanent: true,
	},
	{
		source: '/hub/',
		destination: 'https://hub.headout.com/',
		permanent: true,
	},
	{
		source: '/creators/',
		destination: 'https://creators.headout.com/',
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
