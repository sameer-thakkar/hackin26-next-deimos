const uncss = require('uncss'),
	path = require('path'),
	fs = require('fs'),
	criticalCSSConfig = require('../../criticalCss.config');
const applyUncss = (url, options, pathName, outputPath, device) => {
	uncss(url, options, (error, output) => {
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
};
const main = () => {
	criticalCSSConfig.urls.map(url => {
		applyUncss(
			url.paths,
			criticalCSSConfig.mobileConfig,
			url.displayName,
			url.outputPath.mobile,
			'MOBILE',
		);
		applyUncss(
			url.paths,
			criticalCSSConfig.desktopConfig,
			url.displayName,
			url.outputPath.desktop,
			'DESKTOP',
		);
	});
};

module.exports = main();
