import { useEffect } from 'react';
import { useRouter } from 'next/router';

import { redirectTo } from 'Utils/redirectUtils';

const DeprecatedManageBookingPage = () => {
	const { query } = useRouter();
	const { lang } = query;

	useEffect(() => {
		redirectTo(null, `/${lang}/help`);
	}, [lang]);

	return null;
};

export default DeprecatedManageBookingPage;
