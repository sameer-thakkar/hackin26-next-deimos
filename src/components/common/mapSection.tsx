import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Icon } from '@headout/eevee';
import MapIcon from '@headout/onix/web/ui/stroke/Map';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import LinkCTA from 'Components/common/linkCTA';

import { LANDMARK_MAP_MARKER_URL } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const LeafletMap = dynamic(
	() => import('@headout/aer/src/molecules/LeafletMap'),
	{
		ssr: false,
	},
);

const Wrapper = styled.div`
	margin: 0.625rem 0;
`;

const MapSectionWrapper = styled.div`
	margin: 1.25rem 0;
	width: 100%;
	height: 25rem;
	overflow: hidden;
	border-radius: 0.5rem;
	position: relative;
	z-index: 0;
	.leaflet-tooltip {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)}
		color: ${colors.BLACK};
	}
	.leaflet-control-attribution {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
	}
`;

const mobileMapStyles = css({
	textAlign: 'start',
	'& > div': {
		alignItems: 'start',
	},
});

type MapSectionProps = {
	disableTranslate: boolean;
	latitude: number;
	longitude: number;
	address: string;
	isMobile: boolean;
	onAddressClick: () => any;
	showMap: boolean;
};

const MapSection = ({
	latitude,
	longitude,
	address,
	isMobile = false,
	onAddressClick,
	showMap = true,
}: MapSectionProps) => {
	const handleAddressClick = () => {
		if (!isMobile) {
			window.open(
				`https://www.google.com/maps/place/${latitude}+${longitude}/@${latitude},${longitude},12z`,
			);
		} else {
			onAddressClick();
		}
	};

	return (
		<Wrapper onClick={e => e.stopPropagation()}>
			<Conditional if={latitude}>
				<LinkCTA
					as='button'
					text={address}
					onClick={handleAddressClick}
					linkType='oceanblue'
					leadingIcon={<Icon svg={MapIcon} width={16} />}
					underline={false}
					size={'large'}
					className={isMobile ? mobileMapStyles : ''}
				/>
			</Conditional>

			<Conditional if={latitude && showMap}>
				<MapSectionWrapper>
					<LeafletMap
						showZoomControls={'bottomright'}
						maxZoomLevel={18}
						minZoomLevel={12}
						center={{
							lat: latitude,
							lng: longitude,
						}}
						markers={[
							{
								title: address,
								position: {
									lat: latitude,
									lng: longitude,
								},
								icon: {
									iconUrl: LANDMARK_MAP_MARKER_URL,
									iconSize: [45, 50],
									iconAnchor: [22, 38],
									tooltipAnchor: [0, 10],
								},
								stickyTitleVisibilityLevel: 16,
							},
						]}
						unbounded
					/>
				</MapSectionWrapper>
			</Conditional>
		</Wrapper>
	);
};

export default MapSection;
