import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { getPrismicSlicesFromApi } from 'Utils/prismicUtils';

type PrismicResponse = Awaited<
	Promise<ReturnType<typeof getPrismicSlicesFromApi>>
>;

const useCSRLongform = (currentLFCUID: any, serverLFC: any) => {
	const { query } = useRouter();
	const store = useSelector(state => state);
	const [lfcContent, setLfcContent] = useState<PrismicResponse>(
		serverLFC ?? {},
	);
	const { lang, bypassCache = '' } = query;

	useEffect(() => {
		if (!currentLFCUID || serverLFC?.id === currentLFCUID) return;

		getPrismicSlicesFromApi({
			uid: currentLFCUID,
			lang: lang as string,
			bypassCache: bypassCache as string,
			currentUrl: window?.location?.href,
			state: store,
		}).then(setLfcContent);
	}, []);

	return lfcContent?.id === currentLFCUID ? lfcContent : {};
};

export default useCSRLongform;
