import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { strings } from '@headout/aqua';

import Conditional from 'Components/common/conditional';
import Drawer from 'Components/common/sideDrawer';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import Video from 'Components/common/video';

import { PlaySvg } from 'Assets/commonSvgs';

import { trackEvent } from 'Utils/analytics';
import { getCurrentCity } from 'Utils/stateUtils';

import SlideInOverlay, {
	TCollectionCardData,
} from './components/slideInOverlay';
import { container, heading, videoContainer, videoOverlay } from './styles';

type Props = {
	videoUrl: string;
	fallbackImageUrl: string;
	title: string;
	duration?: string;
	onScrollIntoView?: (ref: any) => void;
};

const VIDEO_OVERLAY_HASH = 'showCollectionVideo';
const COLLECTION_DUMMY_DATA: TCollectionCardData = {
	title: 'AYA Universe Tickets',
	price: 100,
	currency: '$',
	url: 'https://www.headout.com/exclusive-aya-universe-tickets-save-25-headout-c-4669/',
	ratings: {
		show: true,
		count: 100,
		average: 4.5,
	},
	image: '//cdn-imgix.headout.com/category/111/image/1c4705c2-4bd2-4e19-860f-7f2c46d37f3f-DD.jpg',
};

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

	useEffect(() => {
		const shouldShowOverlay = router.asPath.includes(VIDEO_OVERLAY_HASH);
		setFullScreenVideoPlayer(shouldShowOverlay);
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
				removeWhenClosed={false}
			>
				<SlideInOverlay
					title={title}
					videoUrl={videoUrl}
					fallbackImageURl={fallbackImageUrl}
					onBackAction={hideOverlay}
					collectionsInfo={[]}
				/>
			</Drawer>
		</div>
	);
};

export default MustDoThingsVideo;
