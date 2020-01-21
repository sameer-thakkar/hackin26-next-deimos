import wrapWithServerPage from '../../router/wrapWithServerPage';
import getDesktopErrorComp from 'Server/desktop/getDesktopErrorComp';

const asDesktopServerPage = serverFunctions =>
	wrapWithServerPage({
		...serverFunctions,
		getErrorComp: getDesktopErrorComp,
	});

export default asDesktopServerPage;
