import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LazyGMap from 'Components/common/lazyGMap';

import { MapIconSvgNew } from 'Assets/svg/product';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const Wrapper = styled.div`
	margin: 1rem 0;
`;

const AddressWrapper = styled.div`
	cursor: pointer;
	display: flex;
	align-items: center;

	svg {
		display: inline-block;
		height: 1.6rem;
		min-width: 1.6rem;
		margin-right: 0.75rem;

		@media (max-width: 768px) {
			margin-top: 0.5rem;
			align-self: flex-start;
		}
	}

	.address-detail {
		color: ${colors.BEACH};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
	}
`;

const MapSectionWrapper = styled.div`
	margin: 2rem 0;
	div {
		border-radius: 0.8rem;
	}
`;

const MapSection = ({
	disableTranslate,
	latitude,
	longitude,
	address,
	isMobile = false,
	onAddressClick,
}) => {
	const lazyGMapOptions = isMobile
		? {
				scrollwheel: false,
				mapTypeControl: false,
				fullscreenControlOptions: false,
				zoomControlOptions: false,
				fullscreenControl: false,
				zoomControl: false,
				disableDefaultUI: true,
		  }
		: { scrollwheel: false };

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
				<AddressWrapper onClick={handleAddressClick}>
					<MapIconSvgNew stroke={colors.GREY_DS.G2} />
					<p
						className={`address-detail ${
							disableTranslate ? 'notranslate' : ''
						}`}
					>
						{address}
					</p>
				</AddressWrapper>
			</Conditional>

			<Conditional if={latitude}>
				<MapSectionWrapper>
					<LazyGMap
						lat={latitude}
						lng={longitude}
						width='100%'
						height={isMobile ? '20em' : '25em'}
						zoom={14}
						loadingMessage={'Loading map ...'}
						options={lazyGMapOptions}
					/>
				</MapSectionWrapper>
			</Conditional>
		</Wrapper>
	);
};

export default MapSection;
