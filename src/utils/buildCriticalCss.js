const uncss = require('uncss'),
	path = require('path'),
	fs = require('fs'),
	fetch = require('isomorphic-fetch'),
	criticalCSSConfig = require('../../criticalCss.config');

const CRITICAL_CSS_GEN_FAILED_EXCEPTION = 'Critical CSS Generation Failed!';

const applyUncss = (
	urls,
	options,
	pathName,
	outputPath,
	device,
	downloadPath,
	criticalCSSDirectory,
) => {
	const files = urls.map((url, index) => {
		return fetch(url, {
			redirect: 'follow',
			headers: {
				'User-Agent': options.userAgent,
			},
		})
			.then(data => data.text())
			.then(response => {
				const newRelicRegex =
					/<script id="newRelicPerformanceMonitoring" type="text\/javascript">[\s\S]*?<\/script>/g;
				const gtmRegex =
					/<script>[\s\S]*googletagmanager[\s\S]*?<\/script>/g;
				const nextChunkRelativePaths = /\"\/_next\//g;
				const clarityRegex =
					/<script>[\s\S]*c,l,a,r,i,t,y[\s\S]*?<\/script>/g;
				let html = response
					.replace(newRelicRegex, '')
					.replace(gtmRegex, '')
					.replace(clarityRegex, '')
					.replace(
						nextChunkRelativePaths,
						`"https://www.headout.com/_next/`,
					);
				if (!fs.existsSync(path.resolve('.') + downloadPath))
					fs.mkdirSync(path.resolve('.') + downloadPath);
				if (
					!fs.existsSync(
						path.resolve('.') +
							downloadPath +
							pathName.replace(' ', '-'),
					)
				)
					fs.mkdirSync(
						path.resolve('.') +
							downloadPath +
							pathName.replace(' ', '-'),
					);
				if (
					!fs.existsSync(
						path.resolve('.') +
							downloadPath +
							pathName.replace(' ', '-') +
							'/' +
							device,
					)
				)
					fs.mkdirSync(
						path.resolve('.') +
							downloadPath +
							pathName.replace(' ', '-') +
							'/' +
							device,
					);
				fs.writeFileSync(
					`${path.resolve('.')}${downloadPath}${pathName.replace(
						' ',
						'-',
					)}/${device}/${index}.html`,
					html,
				);
				return `${path.resolve('.')}${downloadPath}${pathName.replace(
					' ',
					'-',
				)}/${device}/${index}.html`;
			});
	});
	return Promise.all(files).then(allFileReferences => {
		return new Promise((resolve, reject) => {
			uncss(allFileReferences, options, (error, output) => {
				if (error || !output?.trim?.()) {
					// eslint-disable-next-line no-console
					console.log(
						'[unCSS Error]: ',
						error || CRITICAL_CSS_GEN_FAILED_EXCEPTION,
					);
					reject(error || CRITICAL_CSS_GEN_FAILED_EXCEPTION);
				}
				if (!fs.existsSync(path.resolve('.') + criticalCSSDirectory))
					fs.mkdirSync(path.resolve('.') + criticalCSSDirectory);
				fs.writeFileSync(path.resolve('.') + outputPath, output || '');
				resolve('success');
			});
		});
	});
};

const getBookingPageUrlSet = async () => {
	const { bookingPageUrlSet } = criticalCSSConfig;

	for (let index = 0; index < bookingPageUrlSet.paths.length; index++) {
		const urlElement = bookingPageUrlSet.paths[index],
			tourId = urlElement.bookingId;

		let calendarResponse, calendarResponseMeta, earliestAvailableDate;

		if (!urlElement.dateQueryRequired) {
			bookingPageUrlSet.paths[index] = urlElement.path;
			continue;
		}

		try {
			calendarResponse = await fetch(
				`https://api.headout.com/api/v7/tour-groups/${tourId}/calendar`,
			);
			calendarResponseMeta = await calendarResponse.json();
			earliestAvailableDate = Object.keys(calendarResponseMeta.dates)[0];
		} catch (err) {
			// eslint-disable-next-line no-console
			console.error(
				'Critical CSS Generation failed for one or more booking flow routes, Please re-run the build.',
			);

			// eslint-disable-next-line no-console
			console.error(err);

			return [];
		}

		let requiredUrl = urlElement.path,
			parameterString = (
				requiredUrl.indexOf('?') !== -1 ? '&' : '?'
			).concat('date=', earliestAvailableDate);

		requiredUrl = requiredUrl.concat(parameterString);

		bookingPageUrlSet.paths[index] = requiredUrl;
	}

	return bookingPageUrlSet;
};

const main = async () => {
	const bookingPageUrlSet = await getBookingPageUrlSet();

	const allCriticalCssPromises = [
		bookingPageUrlSet,
		...criticalCSSConfig.urls,
	].reduce((acc, url) => {
		return [
			...acc,
			applyUncss(
				url.paths,
				criticalCSSConfig.mobileConfig,
				url.displayName,
				url.outputPath.mobile,
				'MOBILE',
				criticalCSSConfig.htmlDownloadsPath,
				criticalCSSConfig.criticalCSSDirectory,
			),
			applyUncss(
				url.paths,
				criticalCSSConfig.desktopConfig,
				url.displayName,
				url.outputPath.desktop,
				'DESKTOP',
				criticalCSSConfig.htmlDownloadsPath,
				criticalCSSConfig.criticalCSSDirectory,
			),
		];
	}, []);

	Promise.allSettled(allCriticalCssPromises).then(cCSSPromises => {
		const isCriticalCSSGenRejected = cCSSPromises.some(
			promise => promise.status === 'rejected',
		);

		if (isCriticalCSSGenRejected) {
			// eslint-disable-next-line no-console
			console.error(
				'Critical CSS Generation failed for one or more files, Please re-run the build.',
			);
			process.exit(1);
		}
	});
};

main();
