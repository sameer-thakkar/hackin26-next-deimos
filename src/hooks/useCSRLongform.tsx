import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

import { getPrismicSlicesFromApi } from 'Utils/prismicUtils';

type PrismicResponse = Awaited<
	Promise<ReturnType<typeof getPrismicSlicesFromApi>>
>;

const useCSRLongform = (currentLFCUID: any, serverLFC: any) => {
	const { query } = useRouter();
	const [lfcContent, setLfcContent] = useState<PrismicResponse>(serverLFC);
	const { lang, bypassCache = '' } = query;

	useEffect(() => {
		if (serverLFC.id === currentLFCUID) return;

		getPrismicSlicesFromApi({
			uid: currentLFCUID,
			lang: lang as string,
			bypassCache: bypassCache as string,
			currentUrl: window?.location?.href,
		}).then(setLfcContent);
	}, []);

	return lfcContent?.id === currentLFCUID ? lfcContent : {};
};

export default useCSRLongform;
