import MobileNotFound from 'Containers/mobile/notFound';
import MobileError from 'Containers/mobile/error';

const getMobileErrorComp = statusCode => {
	if (statusCode === 404) return MobileNotFound;
	if (statusCode === 500) return MobileError;
	return null;
};

export default getMobileErrorComp;
