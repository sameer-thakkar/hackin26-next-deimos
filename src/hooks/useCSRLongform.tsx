import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

import { getPrismicSlicesForEntity } from 'Utils/prismicUtils';

type PrismicResponse = Awaited<
	Promise<ReturnType<typeof getPrismicSlicesForEntity>>
>;

const useCSRLongform = (currentLFCUID: any, serverLFC: any) => {
	const { query } = useRouter();
	const [lfcContent, setLfcContent] = useState<PrismicResponse>(serverLFC);
	const { lang } = query;
	useEffect(() => {
		if (serverLFC.id === currentLFCUID) return;

		getPrismicSlicesForEntity({ id: currentLFCUID, lang, req: null }).then(
			setLfcContent,
		);
	}, []);

	return lfcContent?.id === currentLFCUID ? lfcContent : {};
};

export default useCSRLongform;
