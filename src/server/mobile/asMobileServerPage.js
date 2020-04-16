import wrapWithServerPage from '../wrapWithServerPage';
import getMobileErrorComp from './getMobileErrorComp';

const asMobileServerPage = serverFunctions =>
	wrapWithServerPage({
		...serverFunctions,
		getErrorComp: getMobileErrorComp,
	});

export default asMobileServerPage;
