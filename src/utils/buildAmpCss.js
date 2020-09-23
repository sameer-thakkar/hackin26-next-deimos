/* eslint-disable no-console */
const fs = require('fs-extra');
const less = require('less');
const path = require('path');
const postcss = require('postcss');
// const purify = require('purify-css');

const consoleRed = '\x1b[31m%s\x1b[0m';
const consoleBright = '\x1b[1m%s\x1b[0m';

const basePath = path.resolve('.');
const cssDirectory = 'src/css/amp';
const lessDirectory = 'src/less/amp';

const ampPageData = [
	{
		type: 'category',
		url: 'category/1335',
		less: 'category.less',
	},
	{
		type: 'tour',
		url: 'tour/9162',
		less: 'tour.less',
	},
];

const postCssPlugins = [
	require('cssnano')({
		preset: 'default',
	}),
	require('postcss-amp'),
];

const renderLess = () => {
	const cssDirectoryPath = `${basePath}/${cssDirectory}`;

	if (fs.existsSync(cssDirectoryPath)) {
		fs.rmdirSync(cssDirectoryPath, { recursive: true });
	}
	fs.mkdirSync(cssDirectoryPath);

	ampPageData.forEach(item => {
		const itemCssMinFileName = `${item.type}.min.css`;
		const itemCssMinFilePath = `${basePath}/${cssDirectory}/${itemCssMinFileName}`;
		const itemCssMinFileTmpPath = `${itemCssMinFilePath}.tmp`;

		if (item.less) {
			const itemLessEntryPoint = `${basePath}/${lessDirectory}/pages/${item.less}`;

			less.render(
				fs.readFileSync(itemLessEntryPoint).toString(),
				{
					filename: itemLessEntryPoint,
				},
				function (e, output) {
					postcss(postCssPlugins)
						.process(output.css, { from: undefined })
						.then(result => {
							fs.writeFileSync(itemCssMinFileTmpPath, result.css);

							const { size } = fs.statSync(itemCssMinFileTmpPath);

							if (size > 70000) {
								console.log(
									consoleBright,
									`\n${size / 1000}KB`,
									`- Writing ${cssDirectory}/${itemCssMinFileName}`,
								);
								console.log(
									consoleRed,
									`Size of ${itemCssMinFileName} is above 70KB. Please consider shedding the CSS as AMP's max limit is 75KB`,
									`\nVisit https://amp.dev/documentation/guides-and-tutorials/develop/style_and_layout/ for more information`,
								);
							} else {
								fs.writeFileSync(
									itemCssMinFilePath,
									result.css,
								);
								console.log(
									consoleBright,
									`\n${size / 1000}KB`,
									`- Written ${cssDirectory}/${itemCssMinFileName}`,
								);
							}
							fs.unlinkSync(itemCssMinFileTmpPath);
						});
				},
				// Use this for purifying css
				// function (e, output) {
				// 	purify(
				// 		[`${basePath}/pageSources/*`],
				// 		output.css,
				// 		(purifiedResult) => {
				// 			postcss(postCssPlugins)
				// 				.process(purifiedResult, { from: undefined })
				// 				.then((result) => {
				// 					fs.writeFileSync(
				// 						`${basePath}/${cssDirectory}/${itemCssMinFileName}`,
				// 						result.css,
				// 					);
				// 					console.log(
				// 						`Written ${cssDirectory}/${itemCssMinFileName}`,
				// 					);
				// 				});
				// 		},
				// 	);
				// },
			);
		} else {
			console.log(
				`Could not write ${cssDirectory}/${itemCssMinFileName} as ampPageData[less] is missing`,
			);
		}
	});
};

// For fetching amp pages and purifying css based on their selectors.
// Use the function above along with this. Do not `renderLess` in main,
// only `populatePageSources` if using this.

// const populatePageSources = () => {

// 	const baseUrl = 'http://localhost:3000/';
// 	const pageSourcesDirectory = 'pageSources';

// 	console.log(
// 		consoleBright,
// 		`\nThis function is used for populating ./amp/pageSources from the given amp urls and building amp css\n`,
// 	);

// 	const pageSourcesDirectoryPath = `${basePath}/amp/${pageSourcesDirectory}`;

// 	console.log('Deleting pageSources and css');

// 	fs.rmdirSync(pageSourcesDirectoryPath, { recursive: true });
// 	fs.mkdirSync(pageSourcesDirectoryPath, { recursive: true });

// 	console.log('Starting fetch');

// 	let counter = 0;

// 	ampPageData.forEach((item) => {
// 		const fileName = `${pageSourcesDirectory}/${item.url
// 			.trim()
// 			.replace(baseUrl, '')
// 			.replace('/', '-')}.html`;

// 		fetch(`${baseUrl}${item.url}?amp=1`)
// 			.then((res) => res.text())
// 			.then((text) => {
// 				fs.writeFileSync(`${basePath}/${fileName}`, text);
// 				console.log(`${fileName} written`);
// 				counter++;

// 				if (counter === ampPageData.length) {
// 					renderLess();
// 				}
// 			})
// 			.catch((err) => {
// 				console.log(err);
// 				console.log(
// 					consoleRed,
// 					'\n\nHave you started the Next.js dev server?\n',
// 				);
// 			});
// 	});
// };

const main = () => {
	renderLess();
};

module.exports = main();
