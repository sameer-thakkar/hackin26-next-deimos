const uncss = require('uncss'),
	path = require('path'),
	fs = require('fs'),
	fetch = require('isomorphic-fetch'),
	criticalCSSConfig = require('../../criticalCss.config');

const applyUncss = (
	urls,
	options,
	pathName,
	outputPath,
	device,
	downloadPath,
	index,
) => {
	const files = urls.map(url => {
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
	Promise.all(files).then(file => {
		uncss(file, options, (error, output) => {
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
			fs.writeFileSync(path.resolve('.') + outputPath, output);
			// console.log('====================');
			// console.log(`${pathName}:${device} CRITICAL CSS GENERATED`);
			// console.log('====================');
		});
	});
};
const main = () => {
	criticalCSSConfig.urls.map((url, index) => {
		applyUncss(
			url.paths,
			criticalCSSConfig.mobileConfig,
			url.displayName,
			url.outputPath.mobile,
			'MOBILE',
			criticalCSSConfig.htmlDownloadsPath,
			index,
		);
		applyUncss(
			url.paths,
			criticalCSSConfig.desktopConfig,
			url.displayName,
			url.outputPath.desktop,
			'DESKTOP',
			criticalCSSConfig.htmlDownloadsPath,
			index,
		);
	});
};

module.exports = main();
