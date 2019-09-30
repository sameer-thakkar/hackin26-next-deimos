import wrapWithServerPage from '../wrapWithServerPage';
import getDesktopErrorComp from './getDesktopErrorComp';

const asDesktopServerPage = serverFunctions =>
	wrapWithServerPage({
		...serverFunctions,
		getErrorComp: getDesktopErrorComp,
	});

export default asDesktopServerPage;
