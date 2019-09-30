const getLastComponent = renderProps => {
	const components = renderProps.components;
	const comp = components[components.length - 1].WrappedComponent;
	return comp;
};

const getAllComponents = renderProps => {
	const components = renderProps.components.map(
		comp => comp.WrappedComponent,
	);
	return components;
};

const getLastComponentName = renderProps =>
	getLastComponent(renderProps).displayName;

exports.getLastComponent = getLastComponent;
exports.getLastComponentName = getLastComponentName;
exports.getAllComponents = getAllComponents;
