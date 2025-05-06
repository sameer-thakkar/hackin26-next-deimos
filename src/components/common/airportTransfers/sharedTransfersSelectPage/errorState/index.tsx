import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Button from '@headout/aer/src/atoms/Button';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { strings } from '@headout/aqua';

import Image from 'Components/common/image';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { getInitialSelectionState } from 'Utils/sharedAirportTransfer/stateTransformationUtils';
import { getProduct } from 'Utils/stateUtils';

import { BOOKING_FLOW_TYPE } from 'Constants/constants';

import TYPE_LABELS from 'Static/typography/labels';

import type { TNoResultsErrorStateProps } from './interface';

export const NoResultsErrorState = ({
	setSelectionState,
	availableTourIdPropertiesMap,
	potentialPropertyValuesMap,
	openFirstLocationField,
	sectionRef,
}: TNoResultsErrorStateProps) => {
	const ref = useRef<HTMLParagraphElement>(null);

	const router = useRouter();
	const { id: productId } = router.query;
	const product = useSelector(state => getProduct(state, productId));
	const isPointToPointTransfer =
		product?.flowType === BOOKING_FLOW_TYPE.POINT_TO_POINT_TRANSPORT;

	useEffect(() => {
		if (ref.current && PlatformUtils.isDesktop()) {
			ref.current.scrollIntoView({
				behavior: 'smooth',
				block: 'nearest',
			});
		}
	}, []);

	useEffect(() => {
		trackEvent({
			eventName: 'Error Viewed',
			'Error Reason': 'No tours available for the selected filters',
		});
	}, []);

	const handleClearAllFilters = () => {
		const initialSelectionState = getInitialSelectionState({
			allAvailableTourIdPropertiesMap: availableTourIdPropertiesMap,
			selectedTourId: null,
			potentialPropertyValuesMap,
			isPointToPointTransfer,
		});

		setSelectionState(initialSelectionState);

		if (
			potentialPropertyValuesMap.TERMINAL?.length ||
			potentialPropertyValuesMap.DESTINATION?.length > 1 ||
			potentialPropertyValuesMap.FROM_SOURCE?.length ||
			potentialPropertyValuesMap.TO_DESTINATION?.length
		) {
			openFirstLocationField(
				potentialPropertyValuesMap,
				initialSelectionState,
			);
		}

		if (isPointToPointTransfer) {
			window.scrollTo({
				top: 0,
				behavior: 'smooth',
			});
		} else {
			window.scrollTo({
				top: sectionRef.current?.getBoundingClientRect().top,
				behavior: 'smooth',
			});
		}
	};

	return (
		<Container ref={ref}>
			<Image
				width={250}
				height={194}
				alt='No Results illustration'
				sizes='100vw'
				src={
					'https://cdn-imgix.headout.com/assets/svg/shared-airport-transfers-no-results.svg'
				}
			/>

			<h3>{strings.SHARED_AIRPORT_TRANSFER.NO_TRIPS_FOUND}</h3>

			<p className='subtext'>
				{strings.SHARED_AIRPORT_TRANSFER.TRY_RESETTING_FILTERS}
			</p>

			<div>
				<Button
					text={strings.SHARED_AIRPORT_TRANSFER.RESET_FILTERS}
					color='purps'
					variant='primary'
					onClick={handleClearAllFilters}
					size={!PlatformUtils.isDesktop() ? 'small' : 'medium'}
					data-qa-marker={`clear-all-filters-button`}
				/>
			</div>
		</Container>
	);
};

const Container = styled.div`
	margin-top: 2rem;
	display: flex;
	flex-direction: column;
	align-items: center;

	padding-bottom: 0.625rem;

	h3 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		margin-bottom: 0.375rem;
		margin-top: 2rem;
	}

	p.subtext {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
		text-align: center;
		margin-inline: 1.25rem;
	}

	img {
		max-width: 15.625rem;
		height: auto;
	}

	button {
		min-width: max-content;
		width: 13.3125rem;
		margin-top: 1.25rem;
	}

	@media (max-width: 768px) {
		margin-top: 1rem;
		img {
			order: 4;
		}

		h3 {
			margin-top: 0;
		}

		button {
			margin-bottom: 2rem;
		}
	}
`;
