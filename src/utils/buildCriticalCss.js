const uncss = require('uncss'),
	path = require('path'),
	fs = require('fs'),
	fetch = require('isomorphic-fetch'),
	criticalCSSConfig = require('../../criticalCss.config');

const criticalFileNames = [
	'collections-mobile-critical-styles',
	'collections-desktop-critical-styles',
	'city-desktop-critical-styles',
	'city-mobile-critical-styles',
	'category-mobile-critical-styles',
	'category-desktop-critical-styles',
	'sub-category-mobile-critical-styles',
	'sub-category-desktop-critical-styles',
	'homepage-mobile-critical-styles',
	'homepage-desktop-critical-styles',
	'experience-mobile-critical-styles',
	'experience-desktop-critical-styles',
];

const applyUncss = (
	urls,
	options,
	pathName,
	outputPath,
	device,
	downloadPath,
) => {
	const files = urls.map((url, index) => {
		return fetch(url)
			.then(data => data.text())
			.then(response => {
				const tagManagerRegex = /<script id="newRelicPerformanceMonitoring" type="text\/javascript">[\s\S]*?<\/script>/g;
				const html = response.replace(tagManagerRegex, 'test');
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
	Promise.all(files).then(allFileReferences => {
		uncss(allFileReferences, options, (error, output) => {
			if (
				!fs.existsSync(
					path.resolve('.') +
						outputPath.substring(0, outputPath.lastIndexOf('/')),
				)
			)
				fs.mkdirSync(
					path.resolve('.') +
						outputPath.substring(0, outputPath.lastIndexOf('/')),
				);
			fs.writeFileSync(path.resolve('.') + outputPath, output || '');
		});
	});
};
const main = () => {
	if (process.env.NEXT_PUBLIC_NODE_ENV === 'production') {
		criticalCSSConfig.urls.map(url => {
			applyUncss(
				url.paths,
				criticalCSSConfig.mobileConfig,
				url.displayName,
				url.outputPath.mobile,
				'MOBILE',
				criticalCSSConfig.htmlDownloadsPath,
			);
			applyUncss(
				url.paths,
				criticalCSSConfig.desktopConfig,
				url.displayName,
				url.outputPath.desktop,
				'DESKTOP',
				criticalCSSConfig.htmlDownloadsPath,
			);
		});
	} else {
		if (
			!fs.existsSync(path.resolve('.') + '/public/static/css/critical/')
		) {
			fs.mkdirSync(path.resolve('.') + '/public/static/css/critical/');
		}
		criticalFileNames.map(fileName => {
			fs.writeFileSync(
				path.resolve('.') +
					`/public/static/css/critical/${fileName}.css`,
				'',
			);
		});
	}
};

module.exports = main();
