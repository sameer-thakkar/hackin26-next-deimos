import { Route, Router } from 'react-router';
import React from 'react';
import 'Utils/nodeFillers';

// NOTE: require is specific to webpack. Since we are using the same code through node, below polyfill is needed
if (typeof require.ensure !== 'function')
	require.ensure = (d, c) => {
		c(require);
	};
if (typeof require.include !== 'function') require.include = () => {};

// Throws an error in the console if the page wasn't able to load
const errorLoading = error => {
	throw new Error(`Dynamic page loading failed: ${error}`);
};

// Loading modules!
const loadRoute = cb => module => cb(null, module.default);

const paths = [
	<Route
		path='category/:id(/:slug)'
		getComponent={(location, cb) => {
			import('../../components/mobile/superCategoryPage.jsx').then(
				loadRoute(cb),
			);
		}}
	/>,
	<Route
		path='tour/:id(/:country(/:city(/:name)))'
		getComponent={(location, cb) => {
			import('../../components/mobile/productPage.jsx')
				.then(loadRoute(cb))
				.catch(errorLoading);
		}}
	/>,
	<Route
		path='product/card/:id(/:country(/:city(/:name)))'
		getComponent={(location, cb) => {
			import('../../components/mobile/productCardPage.jsx')
				.then(loadRoute(cb))
				.catch(errorLoading);
		}}
	/>,
];

const routes = (
	<Router>
		<Route
			path='/'
			getComponent={(location, cb) => {
				import('../../components/mobile/app.jsx')
					.then(loadRoute(cb))
					.catch(errorLoading);
			}}
		>
			{paths}
		</Route>
		<Route
			path='/:lang'
			getComponent={(location, cb) => {
				import('../../components/mobile/app.jsx')
					.then(loadRoute(cb))
					.catch(errorLoading);
			}}
		>
			{paths}
		</Route>
	</Router>
);

export default routes;
