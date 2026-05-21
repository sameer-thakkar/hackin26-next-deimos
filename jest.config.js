// more node_modules could be part of this
const esModules = [
	'@headout/aer',
	'dateformat',
	'react-native',
	'@headout/brok',
	'@headout/eevee',
	'@headout/onix',
	'@headout/pixie',
	'@headout/espeon',
	'preact',
	'rehype-raw',
	'hast-util-raw',
	'unist-util-position',
	'unist-util-visit',
	'unist-util-visit-parents',
	'unist-util-is',
	'hast-util-from-parse5',
	'hastscript',
	'property-information',
	'hast-util-parse-selector',
	'space-separated-tokens',
	'comma-separated-tokens',
	'vfile-location',
	'web-namespaces',
	'hast-util-to-parse5',
	'zwitch',
	'html-void-elements',
	'@pnp/sp',
	'swiper',
	'ssr-window',
	'dom7',
	'@react-leaflet',
	'react-leaflet',
	'kdbush',
	'@turf',
	'geokdbush',
].join('|');
const { pathsToModuleNameMapper } = require('ts-jest');
const { compilerOptions } = require('./tsconfig');

// jest.config.js
const nextJest = require('next/jest');
/** @type {import('jest').Config} */
const customJestConfig = {};
const createJestConfig = nextJest({
	// Provide the path to your Next.js app to load next.config.js and .env files in your test environment
	dir: './',
});

module.exports = async () => ({
	...(await createJestConfig(customJestConfig)()),
	collectCoverage: true,
	coverageReporters: ['json', 'lcov', 'clover'],
	collectCoverageFrom: [
		'src/**/*.{js,jsx,ts,tsx}',
		'!<rootDir>/node_modules/',
		'pages/**/*.{js,jsx,ts,tsx}',
	],
	verbose: true,
	moduleDirectories: ['node_modules', 'src', 'public'],
	testPathIgnorePatterns: [
		'<rootDir>/.next/',
		'<rootDir>/node_modules/',
		'<rootDir>/.yalc/',
		'<rootDir>/.claude/',
		'<rootDir>/.claude.backup.*/',
		'<rootDir>/.codex/',
		'<rootDir>/.cursor/',
		'<rootDir>/.agents/',
	],
	modulePathIgnorePatterns: [
		'<rootDir>/.claude/',
		'<rootDir>/.claude.backup.*/',
		'<rootDir>/.codex/',
		'<rootDir>/.cursor/',
		'<rootDir>/.agents/',
	],
	setupFilesAfterEnv: [
		'@testing-library/jest-dom/extend-expect',
		'@testing-library/jest-dom',
		'<rootDir>/tests/setup.ts',
		'<rootDir>/tests/setupTranslation.ts',
	],
	moduleNameMapper: {
		'^src/(.*)$': '<rootDir>/src/$1',
		'\\.(scss|sass|css)$': 'identity-obj-proxy',
		'\\.svg$': '<rootDir>/tests/svg.ts',
		'\\.wasm$': 'identity-obj-proxy',
		...pathsToModuleNameMapper(compilerOptions.paths, {
			prefix: '<rootDir>/',
		}),
		'react-markdown': 'react-markdown/react-markdown.min.js',
		'swiper/css': 'identity-obj-proxy',
		'^swiper/react': '<rootDir>/node_modules/swiper/swiper-react.d.ts',
		'^swiper/modules':
			'<rootDir>/node_modules/swiper/types/modules/index.d.ts',
		'react-leaflet': '<rootDir>/__mocks__/react-leaflet.ts',
		'@headout/eevee$':
			'<rootDir>/node_modules/@headout/eevee/dist/index.jsx',
		'@headout/eevee/form':
			'<rootDir>/node_modules/@headout/eevee/dist/form.jsx',
		'^@headout/onix/web/(.*)$':
			'<rootDir>/node_modules/@headout/onix/dist/web/$1',
		'@headout/espeon$':
			'<rootDir>/node_modules/@headout/espeon/dist/components/index.js',
	},
	transformIgnorePatterns: [
		`<rootDir>/node_modules/(?!(?:\\.pnpm/.+/node_modules/)?(?:${esModules})/)`,
	],
	testEnvironment: 'jsdom',
	coverageThreshold: {
		global: {
			branches: 0,
			functions: 0,
			lines: 0,
			statements: 0,
		},
	},
});
