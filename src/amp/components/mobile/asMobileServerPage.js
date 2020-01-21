import wrapWithServerPage from '../../router/wrapWithServerPage';
import getMobileErrorComp from 'Server/mobile/getMobileErrorComp';

const asMobileServerPage = serverFunctions =>
	wrapWithServerPage({
		...serverFunctions,
		getErrorComp: getMobileErrorComp,
	});

export default asMobileServerPage;
