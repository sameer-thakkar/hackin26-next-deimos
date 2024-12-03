import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';

import { strings } from '@headout/aqua';

import Conditional from 'Components/common/conditional';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import Video from 'Components/common/video';

import { PlaySvg } from 'Assets/commonSvgs';

import { trackEvent } from 'Utils/analytics';
import {
	getCollectionCardById,
	getCollectionCardIdsByCityCode,
	getCurrentCity,
} from 'Utils/stateUtils';

import type { TCollection } from 'ReduxTypes/collection';

import { container, heading, videoContainer, videoOverlay } from './styles';

const Drawer = dynamic(
	() =>
		import(
			/** webpackChunkName: "SideDrawer" */ 'Components/common/sideDrawer'
		),
	{
		ssr: false,
	},
);

const SlideInOverlay = dynamic(
	() =>
		import(
			/** webpackChunkName: "SlideInOverlay" */ './components/slideInOverlay'
		),
	{
		ssr: false,
	},
);

type Props = {
	videoUrl: string;
	fallbackImageUrl: string;
	title: string;
	duration?: string;
	onScrollIntoView?: (ref: any) => void;
};

const VIDEO_OVERLAY_HASH = 'showCollectionVideo';

const MustDoThingsVideo = ({
	videoUrl,
	fallbackImageUrl,
	title,
	duration = '10:00',
	onScrollIntoView,
}: Props) => {
	const { displayName } = useSelector(state => getCurrentCity(state) ?? {});
	const router = useRouter();
	const [fullScreenVideoPlayer, setFullScreenVideoPlayer] = useState(false);

	const cityCode = useSelector(state => getCurrentCity(state)?.cityCode);
	const collectionIds = useSelector(state =>
		getCollectionCardIdsByCityCode(state, cityCode),
	);
	const collectionsArray: TCollection[] = useSelector(state =>
		collectionIds.map((collectionId: any) =>
			getCollectionCardById(state, collectionId),
		),
	);

	const formattedCollections = collectionsArray.map(collection => ({
		displayName: collection.displayName,
		price: collection.startingPrice.listingPrice,
		currency: collection.startingPrice.currency,
		url: collection.urlSlug,
		ratings: {
			show: true,
			count: collection.ratingsInfo.ratingsCount,
			average: collection.ratingsInfo.averageRating,
		},
		image: collection.cardImageUrl,
	}));

	useEffect(() => {
		const shouldShowOverlay = router.asPath.includes(VIDEO_OVERLAY_HASH);
		if (shouldShowOverlay) setFullScreenVideoPlayer(shouldShowOverlay);
	}, []);
	useEffect(() => {
		const shouldShowOverlay = router.asPath.includes(VIDEO_OVERLAY_HASH);
		if (!shouldShowOverlay) setFullScreenVideoPlayer(shouldShowOverlay);
	}, [router.asPath]);

	const showOverlay = () => {
		setFullScreenVideoPlayer(true);
		const currentURL = new URL(router.asPath, window.location.origin);
		currentURL.hash = currentURL.hash
			? currentURL.hash + '#' + VIDEO_OVERLAY_HASH
			: VIDEO_OVERLAY_HASH;

		router.push(currentURL.toString(), currentURL.toString(), {
			shallow: true,
			scroll: false,
		});
		trackEvent({
			eventName: 'Video Player Opened',
		});
	};

	const hideOverlay = () => {
		router.back();
		trackEvent({
			eventName: 'Video Player Closed',
		});
	};

	const overlayStyles = videoOverlay();
	return (
		<div className={container}>
			<TrackScrollIntoView callback={onScrollIntoView}>
				<h2 className={heading + ' core-section-header-container'}>
					{strings.formatString(strings.CITY_IN_FOCUS, displayName)}
				</h2>
			</TrackScrollIntoView>
			<div className={videoContainer}>
				<Video
					url={videoUrl}
					fallbackImage={{
						url: fallbackImageUrl,
					}}
					isMuted
					width={343}
					height={194}
				/>
				<div className={overlayStyles.wrapper}>
					<button
						className={overlayStyles.container}
						onClick={showOverlay}
					>
						<div className={overlayStyles.button}>
							<PlaySvg />
						</div>
						<h3 className={overlayStyles.heading}>{title}</h3>
						<Conditional if={duration}>
							<p className={overlayStyles.duration}>{duration}</p>
						</Conditional>
					</button>
				</div>
			</div>
			<Drawer
				position={'right'}
				customTransition='rtl'
				isOpen={fullScreenVideoPlayer}
				customZIndex={100002}
				fullWidth={true}
				focusTrap={false}
				backdrop={true}
				disablePageScroll={true}
				onClose={hideOverlay}
				removeWhenClosed={true}
				className='drawer-container-svj'
			>
				<SlideInOverlay
					title={title}
					videoUrl={videoUrl}
					fallbackImageURl={fallbackImageUrl}
					onBackAction={hideOverlay}
					collectionsInfo={formattedCollections}
				/>
			</Drawer>
		</div>
	);
};

export default MustDoThingsVideo;
