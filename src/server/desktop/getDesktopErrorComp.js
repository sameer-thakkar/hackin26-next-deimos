import DesktopNotFound from 'Containers/desktop/notFound';
import DesktopError from 'Containers/desktop/error';

const getDesktopErrorComp = statusCode => {
	if (statusCode === 404) return DesktopNotFound;
	if (statusCode === 500) return DesktopError;
	return null;
};

export default getDesktopErrorComp;
