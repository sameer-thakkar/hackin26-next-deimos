import { useEffect } from 'react';

import { redirectTo } from 'Utils/redirectUtils';

const DeprecatedManageBookingPage = () => {
	useEffect(() => {
		redirectTo(null, '/help');
	}, []);

	return null;
};

export default DeprecatedManageBookingPage;
