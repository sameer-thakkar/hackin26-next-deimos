/* eslint-disable no-console */
const fs = require('fs-extra');
const { readdirSync, rmSync } = require('fs');
const less = require('less');
const path = require('path');
const postcss = require('postcss');

const consoleBright = '\x1b[1m%s\x1b[0m';

const basePath = path.resolve('.');
const lessDirectory = 'src/less';
const cssDirectory = 'public/static/css/';

const postCssPlugins = [
	require('cssnano')({
		preset: 'default',
	}),
];

const config = [
	{
		type: 'desktopStyles',
		less: 'desktop/DesktopStyle.less',
	},
	{
		type: 'mobileStyles',
		less: 'mobile/MobileStyle.less',
	},
];

const renderLess = () => {
	const cssDirectoryPath = `${basePath}/${cssDirectory}`;

	if (fs.existsSync(cssDirectoryPath)) {
		readdirSync(cssDirectoryPath).forEach(f => {
			if (f !== 'critical') rmSync(`${cssDirectoryPath}/${f}`);
		});
	}

	config.forEach(item => {
		const itemCssMinFileName = `${item.type}.css`;
		const itemCssMinFilePath = `${basePath}/${cssDirectory}/${itemCssMinFileName}`;
		const itemCssMinFileTmpPath = `${itemCssMinFilePath}.tmp`;

		const itemLessEntryPoint = `${basePath}/${lessDirectory}/${item.less}`;

		less.render(fs.readFileSync(itemLessEntryPoint).toString(), {
			filename: itemLessEntryPoint,
		}).then(function (output) {
			postcss(postCssPlugins)
				.process(output.css, { from: undefined })
				.then(result => {
					fs.writeFileSync(itemCssMinFileTmpPath, result.css);

					const { size } = fs.statSync(itemCssMinFileTmpPath);

					fs.writeFileSync(itemCssMinFilePath, result.css);
					console.log(
						consoleBright,
						`\n${size / 1000}KB`,
						`- Written ${cssDirectory}/${itemCssMinFileName}`,
					);

					fs.unlinkSync(itemCssMinFileTmpPath);
				});
		});
	});
};

const main = () => {
	renderLess();
};

module.exports = main();
