import { useEffect, useRef } from 'react';
import { useAtomValue } from 'jotai';
import type { AnimationItem } from 'lottie-web';

import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { dictionaryAtom } from 'State/atoms/dictionary';

import { DINO_LOTTIE_URL } from 'Constants/constants';

import {
	container,
	dinoLottie,
	noResultsHeading,
	noResultsSubtext,
} from './styles';

const NoSearchResults = () => {
	const dictionary = useAtomValue(dictionaryAtom);
	const lottieContainerRef = useRef(null);
	const lottieInstanceRef = useRef<AnimationItem | null>(null);

	useEffect(() => {
		if (!lottieContainerRef.current) return;

		if (lottieInstanceRef.current) {
			lottieInstanceRef.current.destroy();
			lottieInstanceRef.current = null;
		}

		let isMounted = true;

		import('lottie-web').then(lottieWebModule => {
			if (!isMounted || !lottieContainerRef.current) return;

			lottieInstanceRef.current = lottieWebModule.default.loadAnimation({
				autoplay: true,
				loop: true,
				path: DINO_LOTTIE_URL,
				container: lottieContainerRef.current,
			});
		});

		return () => {
			isMounted = false;
			if (lottieInstanceRef.current) {
				lottieInstanceRef.current.destroy();
				lottieInstanceRef.current = null;
			}
		};
	}, []);

	return (
		<div className={container}>
			<LP className={noResultsHeading}>
				{dictionary.SEARCH_LIST_PAGE.NO_RESULT_FOUND}
			</LP>
			<LSpan className={noResultsSubtext}>
				{dictionary.SEARCH_LIST_PAGE.NO_RESULT_SUBTEXT}
			</LSpan>
			<div className={dinoLottie} ref={lottieContainerRef} />
		</div>
	);
};

export default NoSearchResults;
